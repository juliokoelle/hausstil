import { test } from "node:test";
import assert from "node:assert/strict";
import { access, mkdir, mkdtemp, readFile, realpath, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { compile } from "tailwindcss";
import { tailwindCss, tokensCss, tokensJson } from "./tokens-export.ts";
import { cleanSvg, renderAgentFiles } from "./context/render.ts";
import { sampleBrand } from "./brand/fixture.ts";
import type { Brand } from "./brand/schema.ts";
import type { CompanyContext } from "./context/schema.ts";

// Custom properties as [name, value]: one per line in the generated files.
const props = (css: string) => [...css.matchAll(/^\s*(--[\w-]+):\s*(.+);$/gm)].map((m) => [m[1], m[2]] as const);
const KEBAB = /^--[a-z0-9]+(?:-[a-z0-9]+)*(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?$/;

/** The sample brand with a second, dark page and a light ink for it: a brand that defines both modes. */
function twoModes(): Brand {
  const b = structuredClone(sampleBrand);
  b.tokens.colors.push(
    { hex: "#141311", name: "Night Roast", role: "background", usage: "Page at night" },
    { hex: "#f3ede4", name: "Foam", role: "text", usage: "Text at night" },
  );
  return b;
}

test("every token is named in kebab-case after its role or name, and tailwind.css carries the same values", () => {
  const css = new Map(props(tokensCss(sampleBrand)));
  for (const name of css.keys()) assert.match(name, KEBAB);
  assert.equal(css.get("--color-primary"), "#c8553d");
  assert.equal(css.get("--color-ember"), "#c8553d");
  assert.equal(css.get("--color-background"), "#f6f1e9");
  assert.equal(css.get("--font-heading"), "Fraunces, Georgia, serif");
  assert.equal(css.get("--text-h1"), "56px");
  assert.equal(css.get("--text-h1--line-height"), "1.05");
  assert.equal(css.get("--text-h1--letter-spacing"), "-0.02em");
  assert.equal(css.get("--text-h1--font-weight"), "600");
  assert.equal(css.get("--space-unit"), "8px");
  assert.equal(css.get("--space-40"), "40px");
  assert.equal(css.get("--radius-pill"), "9999px");
  assert.equal(css.get("--ease-settle"), "cubic-bezier(0.22, 1, 0.36, 1)");
  assert.equal(css.get("--duration-calm"), "320ms");
  const tw = new Map(props(tailwindCss(sampleBrand)));
  for (const [name, value] of css) assert.equal(tw.get(name), value, name);
});

test("names stay put when the palette is reordered or the brand gains a spacing step", () => {
  const changed = structuredClone(sampleBrand);
  changed.tokens.colors.reverse();
  changed.tokens.spacing.scale.push(12);
  const after = new Map(props(tokensCss(changed)));
  for (const [name, value] of props(tokensCss(sampleBrand))) assert.equal(after.get(name), value, name);
  assert.equal(after.get("--space-12"), "12px");
});

/** A file's CSS before its dark variant, and the dark variant itself. */
const split = (css: string) => {
  const at = css.indexOf(':root[data-theme="dark"]');
  return at < 0 ? [css, ""] : [css.slice(0, at), css.slice(at)];
};

test("a brand with one mode gets one block; with a light and a dark page, the dark role colors are opt-in and names do not switch", () => {
  const one = tokensCss(sampleBrand);
  assert.match(one, /color-scheme: light;/);
  assert.doesNotMatch(one, /prefers-color-scheme|data-theme/);

  for (const css of [tokensCss(twoModes()), tailwindCss(twoModes())]) {
    // Nothing follows the system setting: the dark values come only with data-theme="dark" on <html>.
    assert.doesNotMatch(css, /prefers-color-scheme|:root:not|data-theme="light"/);
    const [root, dark] = split(css);
    assert.match(root, /color-scheme: light;/);
    assert.match(root, /--color-background: #f6f1e9;/);
    assert.match(root, /--color-text: #1b1a17;/);
    assert.match(root, /--color-foam: #f3ede4;/);
    assert.match(dark, /^:root\[data-theme="dark"\] \{\s*color-scheme: dark;\s*--color-background: #141311;\s*--color-text: #f3ede4;\s*\}\n$/);
    assert.doesNotMatch(dark, /--color-primary|--color-foam/, "what is the same in both modes is not repeated");
  }
});

test("a dark footer band with its own light text gives no visitor a dark page: its colors wait for data-theme, and the skill says so", async () => {
  const b = structuredClone(sampleBrand);
  b.tokens.colors.push(
    { hex: "#121212", name: "Footer Band", role: "background", usage: "Footer" },
    { hex: "#ffffff", name: "Footer Text", role: "text", usage: "Text on the footer" },
  );
  for (const css of [tokensCss(b), tailwindCss(b)]) {
    assert.doesNotMatch(css, /prefers-color-scheme/);
    const [root, dark] = split(css);
    assert.match(root, /color-scheme: light;/);
    assert.match(root, /--color-background: #f6f1e9;/);
    assert.match(root, /--color-text: #1b1a17;/);
    assert.match(root, /--color-footer-band: #121212;/);
    assert.match(dark, /--color-background: #121212;\s*--color-text: #ffffff;/);
  }
  // Tailwind keeps the variant as written, behind its attribute.
  assert.match(await buildTailwind(tailwindCss(b), ["bg-background"]), /:root\[data-theme="dark"\] \{\s*color-scheme: dark;\s*--color-background: #121212;/);

  const skill = renderAgentFiles(b)["skills/on-brand/SKILL.md"];
  assert.match(skill, /files set its light colors by default \(`color-scheme: light`\)\. A dark variant of the role colors is opt-in: `data-theme="dark"` on `<html>` turns it on, the system setting alone never does\. Use it only where a dark version is asked for\./);
  assert.match(skill, /`--color-background` Oat `#f6f1e9` \(dark variant: Footer Band `#121212`\)/);
  assert.doesNotMatch(skill, /follow the system setting|has a light and a dark mode/);
});

test("a dark footer band on a light site stays a color by name: no dark mode the text cannot be read in", () => {
  for (const where of ["after the page", "before the page"]) {
    const b = structuredClone(sampleBrand);
    const band = { hex: "#121212", name: "Footer Band", role: "background" as const, usage: "Footer" };
    if (where === "after the page") b.tokens.colors.push(band);
    else b.tokens.colors.unshift(band);
    const css = tokensCss(b);
    assert.doesNotMatch(css, /prefers-color-scheme|data-theme/, where);
    assert.match(css, /color-scheme: light;/, where);
    assert.match(css, /--color-background: #f6f1e9;/, where);
    assert.match(css, /--color-footer-band: #121212;/, where);
    assert.doesNotMatch(css, /--color-background-2/, where);
  }
});

test("values from a website cannot end a declaration: odd fonts, curves and gradients are cleaned or dropped", async () => {
  const evil = structuredClone(sampleBrand);
  evil.tokens.typography.families[0] = { name: 'Fraunces"; } body { display: none', role: "heading", fallback: "serif; } x {" };
  evil.tokens.motion.easing.push({ name: "bad", value: "ease; } :root { --x: 1" });
  evil.tokens.gradients.push(
    { name: "Track", css: "linear-gradient(red, url(https://x.test/t.png))", usage: "" },
    { name: "Open", css: "linear-gradient(#ffffff, #000000) /*", usage: "" },
    { name: "Unclosed", css: "linear-gradient(90deg, #c8553d, rgba(0, 0, 0, 0.5)", usage: "" },
    { name: "Bracket", css: "linear-gradient([red, blue)", usage: "" },
    { name: "Quote", css: "linear-gradient(red, 'blue)", usage: "" },
    { name: "Fine", css: "linear-gradient(90deg, #c8553d, rgba(0, 0, 0, 0.5))", usage: "" },
  );
  for (const css of [tokensCss(evil), tailwindCss(evil)]) {
    assert.equal(css.split("{").length, css.split("}").length, "braces stay balanced");
    assert.equal(css.split("(").length, css.split(")").length, "brackets stay balanced");
    assert.equal(css.split("/*").length, css.split("*/").length, "every comment is closed");
    assert.doesNotMatch(css, /url\(|--ease-bad|--gradient-track|--gradient-open|--gradient-unclosed|--gradient-bracket|--gradient-quote/);
    assert.match(css, /--gradient-fine: linear-gradient\(90deg, #c8553d, rgba\(0, 0, 0, 0\.5\)\);/);
    assert.match(css, /--font-heading: "Fraunces body display: none", "serif x", sans-serif;/);
  }
  // With the open bracket in, Tailwind's parser stopped at "Missing closing }" for either file; now both parse.
  assert.match(await buildTailwind(tailwindCss(evil), ["bg-primary", "rounded-pill"]), /\.rounded-pill \{\s*border-radius: var\(--radius-pill\);/);
  assert.match(await buildTailwind(tokensCss(evil), []), /--radius-pill: 9999px;/);
});

const tailwindDir = path.join(import.meta.dirname, "..", "..", "node_modules", "tailwindcss");
async function buildTailwind(theme: string, candidates: string[]): Promise<string> {
  const compiler = await compile(`@import "tailwindcss";\n${theme}`, {
    base: import.meta.dirname,
    loadStylesheet: async (id, base) => {
      const file = id === "tailwindcss" ? path.join(tailwindDir, "index.css") : path.resolve(base, id);
      return { path: file, base: path.dirname(file), content: await readFile(file, "utf8") };
    },
  });
  return compiler.build(candidates);
}

test("tailwind.css works in Tailwind v4: brand utilities, one class per type level, the brand's font and motion as defaults", async () => {
  const out = await buildTailwind(tailwindCss(sampleBrand), ["bg-primary", "text-h1", "font-heading", "rounded-pill", "ease-settle", "duration-(--duration-calm)", "duration-calm", "transition"]);
  assert.match(out, /--color-primary: #c8553d;/);
  assert.match(out, /\.bg-primary \{\s*background-color: var\(--color-primary\);/);
  assert.match(out, /\.text-h1 \{\s*font-size: var\(--text-h1\);\s*line-height: var\(--tw-leading, var\(--text-h1--line-height\)\);\s*letter-spacing: var\(--tw-tracking, var\(--text-h1--letter-spacing\)\);\s*font-weight: var\(--tw-font-weight, var\(--text-h1--font-weight\)\);/);
  assert.match(out, /\.font-heading \{\s*font-family: var\(--font-heading\);/);
  assert.match(out, /\.rounded-pill \{\s*border-radius: var\(--radius-pill\);/);
  assert.match(out, /\.ease-settle \{[^}]*transition-timing-function: var\(--ease-settle\);/);
  // What the skill tells agents for a duration; Tailwind makes no class of the name itself.
  assert.match(out, /\.duration-\\\(--duration-calm\\\) \{[^}]*transition-duration: var\(--duration-calm\);/);
  assert.doesNotMatch(out, /\.duration-calm\b/);
  assert.match(out, /--default-font-family: Inter, system-ui, sans-serif;/);
  assert.match(out, /--default-transition-duration: 160ms;/);
  assert.match(out, /--default-transition-timing-function: cubic-bezier\(0\.22, 1, 0\.36, 1\);/);
});

test("tokens.json is W3C Design Tokens: typed values, role colors as references, curves and gradients converted", () => {
  const brand = structuredClone(sampleBrand);
  brand.tokens.motion.easing.push({ name: "ease-out", value: "ease-out" });
  brand.tokens.gradients.push(
    { name: "Ember Glow", css: "linear-gradient(135deg, #c8553d, rgb(122 139 111 / 0.5) 80%, transparent)", usage: "Hero only" },
    { name: "Named", css: "linear-gradient(red, #0000ff, #00ff00)", usage: "" },
  );
  const json = JSON.parse(tokensJson(brand));

  // Every token has a $value and a $type of its own or from its group, and every reference resolves.
  const refs: string[] = [];
  const walk = (node: Record<string, unknown>, type?: string) => {
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith("$") || typeof child !== "object" || child === null) continue;
      const c = child as Record<string, unknown>;
      const own = (c.$type as string | undefined) ?? type;
      if ("$value" in c) {
        assert.ok(own, `${key} has a type`);
        JSON.stringify(c.$value).replace(/\{([\w.-]+)\}/g, (_, ref: string) => (refs.push(ref), ""));
      } else walk(c, own);
    }
  };
  walk(json);
  for (const ref of refs) assert.ok(ref.split(".").reduce<Record<string, unknown> | undefined>((n, k) => n?.[k] as Record<string, unknown>, json)?.$value !== undefined, ref);

  assert.equal(json.color.primary.$value, "{color.ember}");
  assert.deepEqual(json.color.ember.$value, { colorSpace: "srgb", components: [0.7843, 0.3333, 0.2392], alpha: 1, hex: "#c8553d" });
  assert.deepEqual(json.space.unit.$value, { value: 8, unit: "px" });
  assert.deepEqual(json.text.h1.$value, { fontFamily: "{font.heading}", fontSize: { value: 56, unit: "px" }, fontWeight: 600, letterSpacing: { value: -1.12, unit: "px" }, lineHeight: 1.05 });
  assert.deepEqual(json.font.heading.$value, ["Fraunces", "Georgia", "serif"]);
  assert.deepEqual(json.ease.out.$value, [0, 0, 0.58, 1]);
  assert.deepEqual(json.duration.fast.$value, { value: 160, unit: "ms" });
  const glow = json.gradient["ember-glow"];
  assert.deepEqual(glow.$value.map((s: { position: number }) => s.position), [0, 0.8, 1]);
  assert.equal(glow.$value[1].color.alpha, 0.5);
  assert.equal(glow.$value[2].color.alpha, 0);
  assert.equal(glow.$extensions.inherit.css, "linear-gradient(135deg, #c8553d, rgb(122 139 111 / 0.5) 80%, transparent)");
  assert.equal(json.gradient.named, undefined, "a stop it cannot read leaves the gradient to the CSS rather than shorten it");
  assert.match(tokensCss(brand), /--gradient-named: linear-gradient\(red, #0000ff, #00ff00\);/);

  const both = JSON.parse(tokensJson(twoModes()));
  assert.deepEqual(both.color.background.$extensions.inherit.modes, { light: "{color.oat}", dark: "{color.night-roast}" });
});

test("the logo keeps only what draws it: whatever runs, loads from outside or hides markup is gone, and the drawing stays", () => {
  const hostile = [
    '<svg viewBox="0 0 10 10" onload="alert(1)"><script>alert(2)</script><path d="M0 0h10v10z"/></svg>',
    '<svg/onload=alert(1)><path d="M0 0"/></svg>',
    '<svg viewBox="0 0 10 10"><scr<scr<script></script>ipt>ipt>alert(1)</script><path d="M0 0h10v10z"/></svg>',
    '<svg><svg:script>alert(1)</svg:script><path d="M0 0"/></svg>',
    '<svg><linearGradient id="a" href="java&#9;script:alert(1)"/><a href="javascript:alert(1)"><path d="M1 1"/></a><path d="M0 0" fill="url(#a)"/></svg>',
    '<svg><linearGradient id="b" xlink:href="java\tscript:alert(1)"/><path d="M0 0"/></svg>',
    '<svg><path d="M0 0"><animate attributeName="href" values="javascript:alert(1)"/><set attributeName="onclick" to="alert(1)"/></path></svg>',
    '<svg><style>@import url(https://x.test/a.css);</style><path d="M0 0" style="fill:url(https://x.test/t)"/></svg>',
    '<svg><image href="https://x.test/t.png"/><path d="M0 0" fill="url(https://x.test/p.svg#a)" mask="ur&#108;(https://x.test/m)"/></svg>',
    '<svg><foreignObject><iframe src="javascript:alert(1)"></iframe></foreignObject><path d="M0 0" stroke="u&colon;rl"/></svg>',
    '<svg><![CDATA[<script>alert(1)</script>]]><!-- <script>alert(2)</script> --><path d="M0 0"/></svg>',
    '<SVG VIEWBOX="0 0 1 1" ONLOAD="alert(1)"><PATH D="M0 0"/><SCRIPT>alert(1)</SCRIPT></SVG>',
    '<svg><title>Logo<img src=x onerror=alert(1)></title><path d="M0 0"/></svg>',
    '<svg><path d="M0 0"/></svg><svg onload="alert(1)"><path d="M1 1"/></svg>',
  ];
  for (const svg of hostile) {
    const clean = cleanSvg(svg);
    if (clean === null) continue; // refused: then no logo.svg is written at all
    assert.match(clean, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, svg);
    const body = clean.replace(/ xmlns(?::xlink)?="[^"]*"/g, "");
    assert.doesNotMatch(body, /script|alert|javascript|\son\w+=|https?:|<(?:a|image|style|foreignObject|animate|set|img)\b|@import/i, svg);
  }
  assert.equal(cleanSvg('<svg><script>alert(1)</script></svg>'), null, "nothing drawn, no logo");

  const logo = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" class="site-css" viewBox="0 0 24 24"><title>Lumen &amp; Co &lt;3</title><defs><linearGradient id="g" x1="0" y1="0"><stop offset="0" stop-color="#c8553d"></stop></linearGradient><linearGradient id="h" xlink:href="#g"/><clipPath id="c"><path d="M0 0h24v24H0z"/></clipPath></defs><g clip-path="url(#c)"><path fill="url(#g)" fill-rule="evenodd" d="M2 2h20v20H2z"></path></g></svg>';
  assert.equal(
    cleanSvg(logo),
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 24"><title>Lumen &amp; Co &lt;3</title><defs><linearGradient id="g" x1="0" y1="0"><stop offset="0" stop-color="#c8553d"></stop></linearGradient><linearGradient id="h" xlink:href="#g"/><clipPath id="c"><path d="M0 0h24v24H0z"/></clipPath></defs><g clip-path="url(#c)"><path fill="url(#g)" fill-rule="evenodd" d="M2 2h20v20H2z"></path></g></svg>',
    "a real logo comes out as it went in, minus the site's class",
  );
});

test("the agent files: tokens, a logo nothing in can run, and a skill naming files, tools, mascot states and who approves corrections", () => {
  const brand = structuredClone(sampleBrand);
  brand.identity.name = "{Lumen: Coffee}";
  brand.tokens.typography.families.push({ name: "GeistMono", role: "mono", fallback: "ui-monospace, monospace" }, { name: "JetBrains Mono", role: "mono", fallback: "monospace" });
  brand.voice.dont = ["Do not shout.", "Exclamation marks"];
  brand.assets.logos = [{ kind: "svg", svg: '<svg viewBox="0 0 10 10" onload="alert(1)"><script>alert(2)</script><path d="M0 0h10v10z"/></svg>', onBackground: "light" }];
  brand.assets.mascot = { name: "Bean", personality: "Calm", images: [{ expression: "main", path: "brand/mascot/mascot.svg" }] };
  const files = renderAgentFiles(brand, {
    mascot: { states: [{ name: "Calm", when: "Nothing is brewing.", expression: "Eyes half closed" }, { name: "Busy", when: "", expression: "Steam rises." }], drawn: [{ name: "Calm", file: "brand/mascot/states/1-calm.png" }] },
    pictures: [{ title: "Where we roast", file: "brand/visuals/roastery-map.svg" }],
  });
  assert.deepEqual(Object.keys(files).sort(), ["brand/logo.svg", "brand/tailwind.css", "brand/tokens.css", "brand/tokens.json", "skills/on-brand/SKILL.md"]);
  assert.equal(files["brand/logo.svg"], '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 0h10v10z"/></svg>\n');

  const skill = files["skills/on-brand/SKILL.md"];
  for (const file of ["brand/tokens.css", "brand/tailwind.css", "brand/tokens.json", "brand/logo.svg", "brand/mascot/mascot.svg", "brand/mascot-concept.md", "brand/visuals/roastery-map.svg"]) assert.ok(skill.includes(`\`${file}\``), file);
  assert.match(skill, /- \*\*Calm\*\* `brand\/mascot\/states\/1-calm\.png`: Nothing is brewing\./);
  assert.match(skill, /- \*\*Busy\*\*: Steam rises\./, "without a drawing or a moment, the state still says what it looks like");
  assert.match(skill, /`--color-primary` Ember `#c8553d`/);
  assert.match(skill, /`p-1`, `p-2`, `p-4`, `p-6`, `p-10`, `p-16`/, "each spacing step as the Tailwind class that hits it");
  assert.match(skill, /In Tailwind: `ease-settle` for a curve, `duration-\(--duration-fast\)` for a duration;/);
  // A name written as one word comes with its split spelling too; one written with spaces stays as it is.
  assert.match(skill, /Load Fraunces and Inter and GeistMono \(or Geist Mono\) and JetBrains Mono yourself/);
  assert.doesNotMatch(skill, /Jet Brains/);
  assert.match(skill, /Prefer the role tokens \(`--color-text`\)/);
  assert.match(skill, /\n- Do not shout\.\n- Avoid: Exclamation marks\.\n/, "each item reads once, no 'Never: Do not'");
  assert.doesNotMatch(skill, /Never: Do/);
  // Over MCP alone, agents get the same files from the tools, and a proposal waits for the owner.
  assert.match(skill, /`get_tokens` with format `css`, `tailwind` or `json` returns these three files/);
  assert.match(skill, /`get_assets` returns each of these with its URL/);
  assert.match(skill, /`get_examples` returns on-brand copy/);
  assert.match(skill, /call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before/);
  assert.match(skill, /Use `correct_brand` only with a person's own words/);
  const description = skill.match(/^description: (.*)$/m)?.[1] ?? "";
  assert.match(JSON.parse(description), /\{Lumen: Coffee\}/, "the description stays one valid YAML string");

  const bare = renderAgentFiles(sampleBrand);
  assert.equal(bare["brand/logo.svg"], undefined);
  assert.match(bare["skills/on-brand/SKILL.md"], /Logo: not in this repository/);
  assert.doesNotMatch(bare["skills/on-brand/SKILL.md"], /states\//);
});

test("the skill's most important rules start with what a person corrected or chose, newest first", () => {
  const brand = structuredClone(sampleBrand);
  const rule = (id: string, source: "extracted" | "chosen" | "corrected", text: string, sinceVersion: string, confidence = 1) => ({ id, area: "color" as const, text, source, confidence, sinceVersion });
  brand.rules = [
    ...[0.9, 0.91, 0.92, 0.93, 0.94, 0.95, 0.96].map((confidence, i) => rule(`e${i}`, "extracted", `Read off the site ${i}.`, "1.0", confidence)),
    rule("e7", "extracted", "Unsure.", "1.0", 0.5),
    rule("c1", "corrected", "Corrected in 1.9.", "1.9"),
    rule("t1", "chosen", "Chosen in 1.0.", "1.0"),
    rule("c2", "corrected", "Corrected in 1.10.", "1.10"),
  ];
  const skill = renderAgentFiles(brand)["skills/on-brand/SKILL.md"];
  const listed = skill.slice(skill.indexOf("The most important:"), skill.indexOf("## Before")).match(/^- .*$/gm);
  assert.deepEqual(listed, [
    "- Corrected in 1.10. (corrected by a person in v1.10)",
    "- Corrected in 1.9. (corrected by a person in v1.9)",
    "- Chosen in 1.0. (chosen by a person in v1.0)",
    "- Read off the site 6.",
    "- Read off the site 5.",
    "- Read off the site 4.",
  ]);
});

test("a correction rewrites the token files and the skill; after a mascot switch the old states and a dropped logo are gone", async () => {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), "inherit-export-")));
  const cwd = process.cwd();
  process.chdir(root); // pipeline.ts takes its data folder from the working directory when it loads
  try {
    const { saveBrandChange, writeAgentFiles } = await import("./repo-write.ts");
    const { BrandStore } = await import("./store/db.ts");
    const host = "lumen.example";
    const dir = path.join(root, "data", "context", host);
    const read = (file: string) => readFile(path.join(dir, file), "utf8");
    const fact = (text: string) => ({ text, source: "https://lumen.example/", confidence: 1 });
    const company: CompanyContext = {
      overview: { whatTheyDo: fact("Roasts coffee"), category: fact("Coffee"), mission: null, founded: null, headquarters: null, stage: null },
      products: [],
      pricing: { model: null, plans: [] },
      customers: { idealCustomer: fact("Commuters"), named: [], proofPoints: [] },
      positioning: { differentiators: [], competitors: [], outsideView: [] },
      people: [],
      messaging: { pillars: [], wordsTheyUse: [], wordsTheyAvoid: [], claims: [] },
      openQuestions: [],
    };
    const start = structuredClone(sampleBrand);
    start.identity.sourceUrl = "https://lumen.example/";
    start.assets.logos = [{ kind: "svg", svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4"><path d="M0 0h4v4z"/></svg>', onBackground: "light" }];
    start.assets.mascot = { name: "Bean", personality: "Calm", images: [{ expression: "main", path: "brand/mascot/candidates/r1-1.png" }] };
    const store = new BrandStore(path.join(root, "data", "hausstil.sqlite"));
    const first = store.saveNewVersion(start);
    store.close();
    await mkdir(path.join(dir, "brand"), { recursive: true });
    await writeFile(path.join(dir, "brand.json"), JSON.stringify(first));
    await writeFile(path.join(dir, "company.json"), JSON.stringify(company));
    const concept = { states: [{ name: "Calm", when: "Nothing is brewing.", expression: "Eyes half closed" }] };
    const guideline = (version: string) => writeFile(path.join(dir, "brand", "guideline.json"), JSON.stringify({ key: "k", version, generatedAt: "", guideline: {}, concept, states: [{ name: "Calm", file: "brand/mascot/states/1-calm.png" }] }));

    // scripts/flatten.ts leaves the guideline at a version the store no longer has: its states still belong to this mascot.
    await guideline("1.9");
    await writeAgentFiles(dir, first);
    assert.match(await read("skills/on-brand/SKILL.md"), /states\/1-calm\.png/);

    await guideline(first.version);
    await writeAgentFiles(dir, first);
    assert.match(await read("skills/on-brand/SKILL.md"), /states\/1-calm\.png/);
    assert.match(await read("brand/logo.svg"), /^<svg/);
    // The file route serves the CSS files the skill names, not only tokens.json.
    const { readRepoFile } = await import("./repo.ts");
    for (const file of ["brand/tokens.css", "brand/tailwind.css"]) assert.equal((await readRepoFile(host, file))?.type, "text/css; charset=utf-8", file);

    const deeper = structuredClone(first);
    deeper.tokens.colors[2].hex = "#a8432f";
    const second = await saveBrandChange(host, deeper, { instruction: "A deeper ember", summary: "Ember is deeper." });
    assert.match(await read("brand/tokens.css"), /--color-primary: #a8432f;/);
    assert.match(await read("brand/tailwind.css"), /--color-ember: #a8432f;/);
    assert.match(await read("brand/tokens.json"), /"hex": "#a8432f"/);
    assert.match(await read("skills/on-brand/SKILL.md"), new RegExp(`Brand v${second.version.replace(".", "\\.")}\\.[\\s\\S]*states/1-calm\\.png`), "same mascot, so its states stay");

    const switched = structuredClone(second);
    switched.assets.mascot = { name: "Kettle", personality: "Warm", images: [{ expression: "main", path: "brand/mascot/candidates/r2-1.png" }] };
    switched.assets.logos = [];
    const third = await saveBrandChange(host, switched, { instruction: "Use Kettle as the mascot", summary: "Kettle is now the mascot." });
    const skill = await read("skills/on-brand/SKILL.md");
    assert.match(skill, /Mascot Kettle/);
    assert.doesNotMatch(skill, /states\/1-calm\.png/, "states drawn for Bean are not offered as Kettle's");
    assert.match(skill, /not written for Kettle yet: `brand\/mascot-concept\.md` still describes the previous mascot/);
    await assert.rejects(access(path.join(dir, "brand", "logo.svg")), "a logo the brand no longer has is removed");

    // After a flatten, v1.0 holds the mascot the guideline was written for, so a switch still shows.
    await guideline("1.9");
    await writeAgentFiles(dir, third);
    assert.match(await read("skills/on-brand/SKILL.md"), /still describes the previous mascot/);
  } finally {
    process.chdir(cwd);
  }
});

test("a fresh build renders the agent files again after the guideline, from the brand with its mascot", async () => {
  // A build calls paid models, so this checks the wiring in buildBrand; writeAgentFiles itself is tested above.
  const src = await readFile(path.join(import.meta.dirname, "pipeline.ts"), "utf8");
  const guide = src.indexOf("writeGuideline(outDir, brand, companyResult.context)");
  const agent = src.indexOf("writeAgentFiles(outDir, brand)");
  assert.ok(guide > 0 && agent > guide, "after the guideline is written");
  assert.ok(agent > src.lastIndexOf("brand = store.saveNewVersion(") && agent < src.indexOf('emit({ type: "done"'), "with the last version, before done");
});
