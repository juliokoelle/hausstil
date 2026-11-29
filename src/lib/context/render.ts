// Brand + company context -> a context repository of Markdown files, the shape agents read.
import type { Brand } from "../brand/schema.ts";
import type { CompanyContext, Fact } from "./schema.ts";
import type { Mention, Page } from "../extract/tavily.ts";
import { compareVersions } from "../store/db.ts";
import { fontNameVariants, isSystemFont } from "../theme.ts";
import { brandTokens, examples, tailwindCss, tokensCss, tokensJson } from "../tokens-export.ts";

export type RepoMeta = { url: string; generatedAt: string; pages: Page[]; outside: Mention[] };

/** What the repository holds beyond brand.json; the caller reads it, so rendering stays free of the file system. */
export type RepoAssets = {
  /** The mascot concept's states and their drawings (brand/guideline.json), only while they belong to the current mascot. */
  mascot?: { states: { name: string; when: string; expression: string }[]; drawn: { name: string; file: string }[] } | null;
  /** The concept in brand/ was written for the mascot before the last switch and is not rewritten yet. */
  staleConcept?: boolean;
  /** Pictures of the company (visuals.json), with paths from the repository root. */
  pictures?: { title: string; file: string }[];
};

const cite = (url: string) => {
  try {
    const u = new URL(url);
    const label = `${u.hostname.replace(/^www\./, "")}${u.pathname === "/" ? "" : u.pathname}`;
    return `[${label}](${url})`;
  } catch {
    return url;
  }
};
const fact = (f: Fact | null, empty = "_Not stated in public sources._") =>
  f ? `${f.text} (${cite(f.source)}${f.confidence < 0.6 ? `, confidence ${f.confidence}` : ""})` : empty;
const facts = (list: Fact[], empty = "_None found in public sources._") => (list.length ? list.map((f) => `- ${fact(f)}`).join("\n") : empty);
const bullets = (list: string[], empty = "_None._") => (list.length ? list.map((s) => `- ${s}`).join("\n") : empty);

export function renderVisualsIndex(
  brand: Brand,
  mascot: { name: string; concept: string; personality: string; why?: string; comment?: string; chosen?: string; options?: { id: string; name: string; concept: string; file: string | null }[] } | null,
  visuals: { id: string; title: string; kind: string; request: string; basedOn: string; checkScore: number | null; error?: string; file: string }[],
): string {
  const ok = visuals.filter((v) => !v.error);
  const image = brand.assets.mascot?.images[0]?.path.replace(/^brand\//, "");
  const mascotPart = mascot
    ? `## Mascot: ${mascot.name}\n\n${mascot.concept}\n\n${mascot.why ?? ""}\n\n${mascot.personality}\n\n${image ? `![${mascot.name}](${image})\n\n` : ""}${
        mascot.options?.length
          ? `Chosen by a person from three options${mascot.comment ? `, with the note: "${mascot.comment}"` : ""}:\n\n${mascot.options.map((o) => `- ${o.id === mascot.chosen ? "**chosen** " : ""}${o.name}: ${o.concept}`).join("\n")}\n\n`
          : ""
      }`
    : "";
  return `# Visuals

_${brand.identity.name} · drawn by F13, recolored and typeset in the brand · brand v${brand.version}_

${mascotPart}## Pictures of the company

| Picture | Kind | Based on | Brand check |
|---|---|---|---|
${ok.filter((v) => v.kind !== "mascot").map((v) => `| [${v.title}](${v.file}) | ${v.kind} | ${v.basedOn} | ${v.checkScore === null ? "n/a" : `${v.checkScore}/100`} |`).join("\n")}

Every picture keeps its original next to it in \`raw/\`, so you can see what the brand changed.
${visuals.some((v) => v.error) ? `\nNot drawn: ${visuals.filter((v) => v.error).map((v) => `${v.title} (${v.error})`).join("; ")}\n` : ""}`;
}

export function renderRepository(brand: Brand, company: CompanyContext, meta: RepoMeta, assets: RepoAssets = {}): Record<string, string> {
  const name = brand.identity.name;
  const t = brand.tokens;
  const header = (title: string) => `# ${title}\n\n_${name} · generated from ${meta.url} on ${meta.generatedAt.slice(0, 10)} · brand v${brand.version}_\n\n`;

  const files: Record<string, string> = {};

  files["README.md"] = `${header(`${name} context repository`)}${brand.identity.oneLine}

Read this before you create anything for ${name}: text, slides, pages, images, emails.

| Folder | What it holds |
|---|---|
| \`company/\` | What ${name} does, sells, for whom, against whom, and how it talks about itself |
| \`brand/\` | Identity tokens (ready for code in \`tokens.css\`, \`tailwind.css\` and \`tokens.json\`), voice, imagery, rules and the brand audit |
| \`skills/on-brand/\` | A skill file agents load to produce on-brand work |
| \`sources.md\` | Every source this repository was built from |
| \`open-questions.md\` | What public sources could not answer; a person should fill these in |

Every fact links to its source. Low-confidence facts are marked.
`;

  files["company/overview.md"] = `${header("Overview")}| | |
|---|---|
| What they do | ${fact(company.overview.whatTheyDo)} |
| Category | ${fact(company.overview.category)} |
| Mission | ${fact(company.overview.mission)} |
| Founded | ${fact(company.overview.founded)} |
| Headquarters | ${fact(company.overview.headquarters)} |
| Stage | ${fact(company.overview.stage)} |
`;

  files["company/products.md"] = `${header("Products")}${
    company.products.length
      ? company.products.map((p) => `## ${p.name}\n\n${p.description} (${cite(p.source)})\n\n${bullets(p.features)}`).join("\n\n")
      : "_No products described in public sources._"
  }\n`;

  files["company/pricing.md"] = `${header("Pricing")}Model: ${fact(company.pricing.model)}\n\n${
    company.pricing.plans.length
      ? `| Plan | Price | Includes | Source |\n|---|---|---|---|\n${company.pricing.plans.map((p) => `| ${p.name} | ${p.price} | ${p.includes} | ${cite(p.source)} |`).join("\n")}`
      : "_No public plans._"
  }\n`;

  files["company/customers.md"] = `${header("Customers")}## Ideal customer\n\n${fact(company.customers.idealCustomer)}\n\n## Named customers\n\n${
    company.customers.named.length ? company.customers.named.map((c) => `- **${c.name}**: ${c.detail} (${cite(c.source)})`).join("\n") : "_None named publicly._"
  }\n\n## Proof points\n\n${facts(company.customers.proofPoints)}\n`;

  files["company/positioning.md"] = `${header("Positioning")}## Differentiators\n\n${facts(company.positioning.differentiators)}\n\n## Competitors\n\n${
    company.positioning.competitors.length ? company.positioning.competitors.map((c) => `- **${c.name}**: ${c.detail} (${cite(c.source)})`).join("\n") : "_None found._"
  }\n\n## How others describe ${name}\n\n${facts(company.positioning.outsideView)}\n`;

  files["company/people.md"] = `${header("People")}${
    company.people.length ? company.people.map((p) => `- **${p.name}**, ${p.role} (${cite(p.source)})`).join("\n") : "_No people named in public sources._"
  }\n`;

  files["company/messaging.md"] = `${header("Messaging")}## Pillars\n\n${
    company.messaging.pillars.length ? company.messaging.pillars.map((p) => `### ${p.title}\n\n${p.message} (${cite(p.source)})`).join("\n\n") : "_None found._"
  }\n\n## Claims\n\n${facts(company.messaging.claims)}\n`;

  files["brand/identity.md"] = `${header("Visual identity")}## Colors

| Name | Hex | Role | Usage |
|---|---|---|---|
${t.colors.map((c) => `| ${c.name} | \`${c.hex}\` | ${c.role} | ${c.usage} |`).join("\n")}

## Typography

${t.typography.families.map((f) => `- **${f.name}** (${f.role}), fallback \`${f.fallback}\``).join("\n")}

| Style | Size | Weight | Line height | Letter spacing |
|---|---|---|---|---|
${t.typography.scale.map((s) => `| ${s.name} | ${s.sizePx}px | ${s.weight} | ${s.lineHeight} | ${s.letterSpacing} |`).join("\n")}

## Spacing and shape

- Base unit ${t.spacing.basePx}px, scale ${t.spacing.scale.join(", ")}px
- Radii: small ${t.radii.smallPx}px, medium ${t.radii.mediumPx}px, large ${t.radii.largePx}px${t.radii.pill ? ", pill shapes in use" : ""}

## Motion

${t.motion.principle}

${t.motion.easing.map((e) => `- ${e.name}: \`${e.value}\``).join("\n")}
${t.motion.durationsMs.map((d) => `- ${d.name}: ${d.ms}ms`).join("\n")}

## Logo

${brand.assets.logos.length ? `${brand.assets.logos.length} logo version(s) captured from the site, for use on ${brand.assets.logos[0].onBackground} backgrounds.` : "_No logo file captured; use the logo from the website._"}
`;

  files["brand/voice.md"] = `${header("Voice")}Traits: ${brand.voice.traits.join(", ")}

## Do

${bullets(brand.voice.do)}

## Don't

${bullets(brand.voice.dont)}

## Words they use

${bullets(company.messaging.wordsTheyUse)}

## Words they avoid

${bullets(company.messaging.wordsTheyAvoid)}

## In their own words

${brand.voice.examples.map((e) => `> ${e}`).join("\n\n")}
`;

  files["brand/imagery.md"] = `${header("Imagery")}${bullets(brand.assets.imagery)}\n`;

  files["brand/rules.md"] = `${header("Rules")}Each rule is one checkable instruction. Source shows where it came from: extracted from the site, chosen by a person, or corrected after a mistake.

| # | Area | Rule | Source | Confidence |
|---|---|---|---|---|
${brand.rules.map((r, i) => `| ${i + 1} | ${r.area} | ${r.text.replace(/\|/g, "\\|")} | ${r.source} | ${r.confidence} |`).join("\n")}
`;

  files["brand/audit.md"] = `${header("Brand audit")}What looks intentional, what looks like drift, and where the site contradicts itself.

${brand.audit.map((a) => `## ${a.kind === "intentional" ? "Intentional" : a.kind === "drift" ? "Drift" : "Conflict"}: ${a.finding}\n\n- Evidence: ${a.evidence}\n- Suggestion: ${a.suggestion}`).join("\n\n")}
`;

  Object.assign(files, renderAgentFiles(brand, assets));

  files["sources.md"] = `${header("Sources")}## Company website\n\n${meta.pages.map((p) => `- ${cite(p.url)}`).join("\n")}\n\n## Outside\n\n${
    meta.outside.length ? meta.outside.map((m) => `- ${m.title}: ${cite(m.url)}`).join("\n") : "_None._"
  }\n`;

  files["open-questions.md"] = `${header("Open questions")}Public sources do not answer these. A person at ${name} should fill them in.\n\n${bullets(company.openQuestions)}\n`;

  return files;
}

/** The files an agent builds from: tokens for code, the logo, and the skill that says how to use all of it. */
export function renderAgentFiles(brand: Brand, assets: RepoAssets = {}): Record<string, string> {
  const logo = logoFile(brand);
  return {
    "brand/tokens.css": tokensCss(brand),
    "brand/tailwind.css": tailwindCss(brand),
    "brand/tokens.json": tokensJson(brand),
    ...(logo ? { "brand/logo.svg": logo } : {}),
    "skills/on-brand/SKILL.md": skillFile(brand, assets, logo !== null),
  };
}

/** The captured logo brand/logo.svg is written from; whatever names its background must take the same one. */
export const logoSource = (brand: Brand) => brand.assets.logos.find((l) => l.kind === "svg" && l.svg);

/** The captured SVG logo as a file of its own: agents paste it into pages, so nothing in it may run or load. */
function logoFile(brand: Brand): string | null {
  const svg = logoSource(brand)?.svg;
  const clean = svg ? cleanSvg(svg) : null;
  return clean ? `${clean}\n` : null;
}

// What a logo is drawn with. Everything else (script, style, foreignObject, a, image, use, animate, set) goes, content and all.
const SVG_TAGS = new Map(
  ["svg", "g", "defs", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "linearGradient", "radialGradient", "stop", "clipPath", "mask", "text", "tspan", "title", "desc"].map((n) => [n.toLowerCase(), n]),
);
// Geometry and paint only: no event handlers, no style (CSS can load from outside), no class (the page's CSS would reach in).
const SVG_ATTRS = new Map(
  [
    "id", "viewBox", "preserveAspectRatio", "width", "height", "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "fx", "fy", "fr", "d", "points", "pathLength", "transform",
    "offset", "gradientUnits", "gradientTransform", "spreadMethod", "clipPathUnits", "maskUnits", "maskContentUnits", "href", "xlink:href",
    "fill", "fill-opacity", "fill-rule", "stroke", "stroke-width", "stroke-opacity", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit", "stroke-dasharray", "stroke-dashoffset",
    "opacity", "color", "clip-path", "clip-rule", "mask", "stop-color", "stop-opacity", "display", "visibility", "overflow", "vector-effect", "shape-rendering",
    "font-family", "font-size", "font-weight", "font-style", "letter-spacing", "text-anchor", "dominant-baseline", "dx", "dy", "role", "aria-label", "aria-hidden",
  ].map((n) => [n.toLowerCase(), n]),
);
// SVG shows text only in these.
const TEXT_TAGS = new Set(["text", "tspan", "title", "desc"]);
// A comment, CDATA or declaration; an end tag; a start tag with its attributes; text up to the next "<"; a "<" that starts nothing.
const SVG_TOKEN = /<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[[\s\S]*?(?:\]\]>|$)|<[!?][^>]*>?|<\/([A-Za-z][\w:.-]*)\s*>|<([A-Za-z][\w:.-]*)((?:\s+[^\s"'<>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>=`]+))?)*)\s*(\/?)>|[^<]+|</g;
const SVG_ATTR = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>=`]+)))?/g;
const REF = /&(?:#x([0-9a-f]+);?|#(\d+);?|(amp|lt|gt|quot|apos);)/gi;
const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
// A value may point inside the logo (url(#a)), never outside it or at code.
const UNSAFE = /javascript:|vbscript:|data:|expression\(|@import|\\|url\((?!['"]?#)/i;
const escapeAttr = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeText = (v: string) => v.replace(/&(?!#x[0-9a-f]+;|#\d+;|(?:amp|lt|gt|quot|apos);)/gi, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** A value as a browser reads it; null when it holds a reference this does not know, since "&colon;" decodes in HTML. */
function attrValue(raw: string): string | null {
  if (raw.replace(REF, "").includes("&")) return null;
  return raw.replace(REF, (_: string, hex?: string, dec?: string, named?: string) => {
    if (named) return NAMED[named.toLowerCase()];
    const n = parseInt(hex ?? dec ?? "", hex ? 16 : 10);
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "\uFFFD";
  });
}

function svgAttrs(raw: string): string {
  const kept = new Map<string, string>();
  for (const [, attr, quoted, single, bare] of raw.matchAll(SVG_ATTR)) {
    const name = SVG_ATTRS.get(attr.toLowerCase());
    const written = quoted ?? single ?? bare;
    const value = name && written !== undefined && !kept.has(name) ? attrValue(written) : null;
    if (!name || value === null) continue;
    // href only to a part of this file; other values as the browser reads them, with the spaces that split "java\tscript:" gone.
    if (name.endsWith("href") ? !/^#[\w.:-]+$/.test(value.trim()) : UNSAFE.test(value.replace(/[\s\p{Cc}]+/gu, ""))) continue;
    kept.set(name, value);
  }
  return [...kept].map(([n, v]) => ` ${n}="${escapeAttr(v)}"`).join("");
}

/**
 * An SVG with only what draws a logo: the elements and attributes above, references inside the file, text where SVG shows it.
 * The result is rebuilt from those parts, so nothing the input hid can survive in it. Null when nothing drawn is left.
 */
export function cleanSvg(svg: string): string | null {
  const out: string[] = [];
  const open: string[] = [];
  let skip: { name: string; depth: number } | null = null;
  for (const [token, end, start, attrs, self] of svg.matchAll(SVG_TOKEN)) {
    const name = (end ?? start)?.toLowerCase();
    if (skip) {
      if (name === skip.name && !self) skip.depth += end ? -1 : 1;
      if (!skip.depth) skip = null;
      continue;
    }
    const parent = open.at(-1);
    if (start) {
      const tag = SVG_TAGS.get(name!);
      if (!out.length && tag !== "svg") return null;
      // Title and desc hold plain text: in an HTML page, markup inside them is read as HTML.
      if (!tag || parent === "title" || parent === "desc") {
        if (!self) skip = { name: name!, depth: 1 };
        continue;
      }
      out.push(`<${tag}${out.length ? "" : ' xmlns="http://www.w3.org/2000/svg"'}${svgAttrs(attrs ?? "")}${self ? "/>" : ">"}`);
      if (!self) open.push(tag);
      else if (!open.length) break;
      continue;
    }
    if (end) {
      const at = open.lastIndexOf(SVG_TAGS.get(name!) ?? "");
      if (at < 0) continue;
      while (open.length > at) out.push(`</${open.pop()}>`);
      // The root is closed: nothing after it belongs to the logo.
      if (!open.length) break;
      continue;
    }
    // Comments, CDATA and declarations go; text stays where SVG shows it.
    if (token.length > 1 && token.startsWith("<")) continue;
    if (parent && TEXT_TAGS.has(parent)) out.push(escapeText(token));
  }
  while (open.length) out.push(`</${open.pop()}>`);
  const clean = out.join("");
  if (!/<(?:path|rect|circle|ellipse|line|polyline|polygon|text)\b/.test(clean)) return null;
  return clean.includes(" xlink:href=") ? clean.replace(' xmlns="http://www.w3.org/2000/svg"', '$& xmlns:xlink="http://www.w3.org/1999/xlink"') : clean;
}

function skillFile(brand: Brand, assets: RepoAssets, hasLogo: boolean): string {
  const name = brand.identity.name;
  const t = brand.tokens;
  const k = brandTokens(brand);
  const ex = examples(k);
  const one = (s: string) => s.replace(/\s+/g, " ").trim();
  const c = (s: string) => `\`${s}\``;

  const roles = k.roles
    .map(({ key, colors: [light, dark] }) => `${c(`--color-${key}`)} ${light.name} ${c(light.hex)}${dark && dark !== light ? ` (dark variant: ${dark.name} ${c(dark.hex)})` : ""}`)
    .join(", ");
  // Nothing in a capture says the site follows the system setting, so the second set of colors waits to be asked for.
  const modes =
    k.modes.length === 2
      ? `${name}'s files set its light colors by default (\`color-scheme: light\`). A dark variant of the role colors is opt-in: \`data-theme="dark"\` on \`<html>\` turns it on, the system setting alone never does. Use it only where a dark version is asked for. Colors by name never change.`
      : `${name} is a ${k.modes[0]} brand, and the files set \`color-scheme: ${k.modes[0]}\`. It has no ${k.modes[0] === "light" ? "dark" : "light"} mode: if you need one, ask a person instead of inventing it.`;
  // A name the site's CSS writes as one word ("GeistMono") can be listed split on Google Fonts ("Geist Mono"), or not (DynaPuff):
  // such a name comes with both spellings. One written with spaces ("JetBrains Mono") is already the listed one.
  const listed = (f: string) => {
    const split = /\s/.test(f) ? f : fontNameVariants(f).at(-1)!;
    return split === f ? f : `${f} (or ${split})`;
  };
  const web = [...new Set(k.fonts.map((f) => f.family).filter((f) => f && !isSystemFont(f)).map(listed))];
  const steps = k.space.steps;
  // Tailwind's own spacing stays at 4px a step; the classes below hit the brand's steps exactly.
  const tw = steps.map((s) => c(Number.isInteger(s.px) ? `p-${s.px / 4}` : `p-(--space-${s.key})`)).join(", ");
  const [curve, duration] = [k.ease[0], k.durations[0]];
  // Tailwind makes a class of every curve (ease-<name>) but of no duration: those go through their variable.
  const motionTw = [curve && `${c(`ease-${curve.key}`)} for a curve`, duration && `${c(`duration-(--duration-${duration.key})`)} for a duration`].filter(Boolean).join(", ");
  const svgLogo = logoSource(brand);
  const shownLogo = brand.assets.logos.find((l) => l.kind === "img" && /^https?:\/\/\S+$/.test(l.src ?? ""));
  const mascot = brand.assets.mascot;
  // A person's decisions come first (corrections, then taste choices, newest first), then what was read off the site, surest first.
  const order = { corrected: 0, chosen: 1, extracted: 2 };
  const top = brand.rules
    .filter((r) => r.confidence >= 0.85)
    .sort((a, b) => order[a.source] - order[b.source] || compareVersions(b.sinceVersion, a.sinceVersion) || b.confidence - a.confidence)
    .slice(0, 6);
  const by = (r: Brand["rules"][number]) => (r.source === "extracted" ? "" : ` (${r.source} by a person in v${r.sinceVersion})`);
  // An item that says "Do not ..." stands as written; a bare noun ("Exclamation marks") gets its "Avoid".
  const avoid = brand.voice.dont
    .slice(0, 3)
    .map((d) => one(d).replace(/[.\s]+$/, ""))
    .map((d) => `- ${/^(?:do not|don['’]t|never|avoid|no)\b/i.test(d) ? "" : "Avoid: "}${d}.`);

  const code = [
    `- Colors by role: ${roles}. The same colors by name: ${k.palette.map((p) => c(`--color-${p.key}`)).join(", ")}. There are no others: in Tailwind, never reach for its default palette (\`bg-blue-500\`).`,
    `- ${modes}`,
    `- Type: ${k.fonts.map((f) => `${c(`--font-${f.key}`)} ${f.family || f.stack[0]}`).join(", ")}.${web.length ? ` Load ${web.join(" and ")} yourself (Google Fonts or the company's own files); system fonts need nothing.` : ""}${
      ex.level ? ` Sizes: ${k.text.map((s) => c(`--text-${s.key}`)).join(", ")}, each with its line height, letter spacing and weight beside it (${c(`--text-${ex.level}--line-height`)}); in Tailwind, ${c(`text-${ex.level}`)} sets all four.` : ""
    }`,
    steps.length
      ? `- Spacing: the steps ${steps.map((s) => s.px).join(", ")} px (${c(`--space-${steps[0].key}`)} to ${c(`--space-${steps[steps.length - 1].key}`)}) on a ${k.space.unitPx}px grid (${c("--space-unit")}). In Tailwind they are ${tw}, the same numbers for gap, margin and size. Stay on these steps.`
      : `- Spacing: a ${k.space.unitPx}px grid (${c("--space-unit")}).`,
    `- Radii: ${k.radii.map(([key, px]) => `${c(`--radius-${key}`)} ${key === "pill" ? "for pills" : `${px}px`}`).join(", ")} (Tailwind: ${k.radii.map(([key]) => c(`rounded-${key}`)).join(", ")}).`,
    `- Motion: ${[...k.ease.map((e) => `${c(`--ease-${e.key}`)} ${c(e.value)}`), ...k.durations.map((d) => `${c(`--duration-${d.key}`)} ${d.ms}ms`)].join(", ")}. ${one(t.motion.principle)}${
      motionTw ? ` In Tailwind: ${motionTw}${curve && duration ? `; a bare \`transition\` already uses ${c(`--ease-${curve.key}`)} and ${c(`--duration-${duration.key}`)}` : ""}.` : ""
    }`,
    ...(k.gradients.length ? [`- Gradients: ${k.gradients.map((g) => `${c(`--gradient-${g.key}`)}: ${one(g.usage)}`).join(" ")} In Tailwind: ${c(`bg-(image:--gradient-${k.gradients[0].key})`)}.`] : []),
    ...(t.material.glass || t.material.grain ? [`- Material: ${[t.material.glass && "liquid glass", t.material.grain && "grain"].filter(Boolean).join(" and ")}; how it is built is in \`brand/guideline.md\`.`] : []),
  ];

  const things = [
    svgLogo && hasLogo
      ? `- Logo: \`brand/logo.svg\`, made for ${svgLogo.onBackground === "any" ? "any background" : `${svgLogo.onBackground} backgrounds`}. Place the file as it is: never redraw, recolor, stretch or retype it.`
      : shownLogo
        ? `- Logo: not in this repository; the website shows it at ${c(shownLogo.src!)}. Never redraw or retype it.`
        : "- Logo: not in this repository. Ask a person for the file; never draw or retype it.",
    ...(mascot
      ? [
          `- Mascot ${mascot.name}: ${mascot.images[0] ? c(mascot.images[0].path) : "no picture yet"}.`,
          ...(assets.mascot?.states.length
            ? [
                "  Show the state that fits the moment:",
                ...assets.mascot.states.map((s) => {
                  const file = assets.mascot?.drawn.find((d) => d.name === s.name)?.file;
                  return `  - **${one(s.name)}**${file ? ` ${c(file)}` : ""}: ${one(s.when || s.expression)}`;
                }),
                `  How many per view, the smallest size and where ${mascot.name} never appears: \`brand/mascot-concept.md\`.`,
              ]
            : assets.staleConcept
              ? [`  Its states and rules of use are not written for ${mascot.name} yet: \`brand/mascot-concept.md\` still describes the previous mascot, so do not use it until the guideline is rewritten.`]
              : ["  Its states and rules of use: `brand/mascot-concept.md`, once the guideline is written."]),
        ]
      : []),
    ...(assets.pictures?.length
      ? [`- Pictures of ${name}, already in the brand; use them as they are:`, ...assets.pictures.map((p) => `  - ${one(p.title)}: ${c(p.file)}`)]
      : [`- Pictures of ${name}, once drawn: \`brand/visuals/\`, titled in \`brand/visuals.md\`. Use them as they are.`]),
  ];

  // Quoted, because a name like "{Tech: Europe}" would break the YAML of a plain value.
  const description = `Use before creating anything ${name} shows to the outside world: copy, slides, pages, emails, graphics and code. Gives ${name}'s tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides.`;
  return `---
name: ${brand.identity.slug}-on-brand
description: ${JSON.stringify(description)}
---

# Working on-brand for ${name}

Brand v${brand.version}. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read \`brand/guideline.md\` (when present), \`brand/voice.md\` and \`brand/rules.md\` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | \`brand/tokens.css\` | \`color: var(--color-${ex.ink}); font-family: var(--font-${ex.body});\` |
| Tailwind CSS v4 | \`brand/tailwind.css\`, imported after \`@import "tailwindcss";\` | \`bg-${ex.ground} text-${ex.ink} font-${ex.heading}${ex.level ? ` text-${ex.level}` : ""} rounded-md\` |
| Figma, Style Dictionary, other design tools | \`brand/tokens.json\` | W3C Design Tokens (DTCG) |

On the inherit MCP server, \`get_tokens\` with format \`css\`, \`tailwind\` or \`json\` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (\`--color-${ex.ink}\`): a correction can rename or remove a color, and its name token goes with it.

${code.join("\n")}

## Logo, mascot and pictures

On the inherit MCP server, \`get_assets\` returns each of these with its URL.

${things.join("\n")}

## Words

Write like this: ${brand.voice.traits.join(", ").toLowerCase()}.${avoid.length ? `\n\n${avoid.join("\n")}` : ""}

The voice in full, with words to use and to avoid: \`brand/voice.md\`. On the inherit MCP server, \`get_examples\` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in \`brand/rules.md\`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one.${top.length ? ` The most important:\n\n${top.map((r) => `- ${one(r.text)}${by(r)}`).join("\n")}` : ""}

## Before you hand anything over

Check it. On the inherit MCP server, \`check_output\` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against \`brand/rules.md\` yourself. If the verdict is fix, use \`fix_output\` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call \`propose_correction\` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use \`correct_brand\` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
`;
}
