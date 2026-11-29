// inherit as an MCP server (stdio). Agents read a company's brand, its tokens, assets and examples, check
// their work against it, propose changes its owner approves, or build a new one. Minimal JSON-RPC over
// stdin/stdout, no framework. Imported instead of run, it only exports the tools (to call them directly),
// working on data/ in the current folder.
// Claude Code: claude mcp add inherit -- node /absolute/path/to/hausstil/scripts/mcp.ts
// A private showroom (data/owners/<host>.json) exists only for the admin, as on the web. A client is the admin when
// its own config passes the access code: claude mcp add inherit -e INHERIT_ACCESS_CODE=<code> -- node .../scripts/mcp.ts
import path from "node:path";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import type { Brand } from "../src/lib/brand/schema.ts";
import type { VisualsIndex } from "../src/lib/repo.ts";
import type { Touchpoints } from "../src/lib/touchpoints.ts";

const root = path.join(import.meta.dirname, "..");
// Read before .env: the server reads .env for every client that starts it, so a code kept there would make every agent the admin.
const admin = Boolean(process.env.INHERIT_ACCESS_CODE?.trim());
if (import.meta.main) {
  process.chdir(root);
  if (existsSync(path.join(root, ".env"))) process.loadEnvFile(path.join(root, ".env"));
}

const { listRepos, loadRepo, validHost } = await import("../src/lib/repo.ts");
const { checkOutput } = await import("../src/lib/check/judge.ts");
const { inspect } = await import("../src/lib/check/fix.ts");
const { decidedOn, handoff } = await import("../src/lib/check/decide.ts");
const { applyCorrection } = await import("../src/lib/brand/correct.ts");
const { readRepoAssets, saveBrandChange } = await import("../src/lib/repo-write.ts");
const { repoDir } = await import("../src/lib/pipeline.ts");
const { within } = await import("../src/lib/paths.ts");
const { addComment, parseComment } = await import("../src/lib/comments.ts");
const { readOwner } = await import("../src/lib/owners.ts");
const { tailwindCss, tokensCss, tokensJson } = await import("../src/lib/tokens-export.ts");
const { logoSource } = await import("../src/lib/context/render.ts");
const { copyKey } = await import("../src/lib/touchpoints.ts");

const WEB = process.env.INHERIT_URL ?? "http://localhost:3010";
const log = (...a: unknown[]) => console.error("[inherit-mcp]", ...a); // stdout is the protocol
// One stdio server serves one client; the name it gave in initialize marks what its agent proposes.
let agentName: string | undefined;

type Tool = { name: string; description: string; inputSchema: object; run: (args: Record<string, unknown>) => Promise<string> };

const host = (args: Record<string, unknown>) => {
  const h = String(args.host ?? "").toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  if (!validHost(h)) throw new Error(`Unknown host "${args.host}". Use list_brands.`);
  return h;
};

/** Hidden from this client: a private showroom, unless it is the admin. */
const hidden = async (h: string) => !admin && (await readOwner(h)) !== null;

/** The host and its brand; a private showroom answers exactly as a brand that does not exist. */
async function brandFor(args: Record<string, unknown>) {
  const h = host(args);
  const repo = (await hidden(h)) ? null : await loadRepo(h);
  if (!repo) throw new Error(`No brand for ${h} yet. Use build_brand.`);
  return { h, repo };
}

// The token files are written by the same exporter, so a brand without them yet answers under the same names.
const TOKENS = {
  css: { file: "brand/tokens.css", build: tokensCss },
  json: { file: "brand/tokens.json", build: tokensJson },
  tailwind: { file: "brand/tailwind.css", build: tailwindCss },
};

/** The parts of the showroom by the titles it gives them (src/app/b/[host]/page.tsx); a comment's pin shows only on an exact one. */
function sectionsOf(brand: Brand, visuals: VisualsIndex | null): string[] {
  const mascot = brand.assets.mascot ? [`Meet ${brand.assets.mascot.name}`] : [];
  const drawn = (visuals?.visuals ?? []).some((v) => !v.error && v.kind !== "mascot") ? [`${brand.identity.name}, drawn`] : [];
  return ["Hero", "Guideline", ...mascot, ...drawn, "Touchpoints", "Inspector", "Audit", "Rules agents follow", "Context repository", "Versions"];
}

export const TOOLS: Tool[] = [
  {
    name: "list_brands",
    description: "List the companies whose brand inherit knows, with version and one-line description.",
    inputSchema: { type: "object", properties: {} },
    run: async () => {
      const all = await listRepos();
      const hide = await Promise.all(all.map((r) => hidden(r.host)));
      const repos = all.filter((_, i) => !hide[i]);
      if (!repos.length) return "No brands yet. Use build_brand with a company URL.";
      return repos.map((r) => `- ${r.host}: ${r.name} (v${r.version}), ${r.oneLine}`).join("\n");
    },
  },
  {
    name: "get_brand",
    description: "Get a company's brand before creating anything for it: how to work on-brand, colors, typography, motion, voice and rules. Call this first, then follow it exactly. The audit of its website comes with get_examples.",
    inputSchema: { type: "object", properties: { host: { type: "string", description: "Company domain, e.g. qontext.ai" } }, required: ["host"] },
    run: async (args) => {
      const { h, repo } = await brandFor(args);
      const dir = repoDir(h);
      const read = (f: string) => readFile(within(dir, f), "utf8").catch(() => "");
      const t = repo.brand.tokens;
      const tokens = { colors: t.colors, typography: t.typography, spacing: t.spacing, radii: t.radii, motion: t.motion, gradients: t.gradients, material: t.material };
      // The concept only while it belongs to the current mascot, as SKILL.md and get_assets decide: after a switch it describes another character.
      const assets = await readRepoAssets(dir, repo.brand);
      return [
        await read("skills/on-brand/SKILL.md"),
        await read("brand/guideline.md"),
        await read("brand/voice.md"),
        await read("brand/rules.md"),
        assets.mascot ? await read("brand/mascot-concept.md") : "",
        `## Tokens (v${repo.brand.version})\n\n\`\`\`json\n${JSON.stringify(tokens, null, 2)}\n\`\`\``,
        `Showroom: ${WEB}/b/${h}`,
        [
          "## More tools for this brand",
          "",
          "- get_tokens: these tokens as CSS variables, JSON or a Tailwind theme, ready for code.",
          "- get_assets: the logo, the mascot in each state and the pictures, with image URLs and repository paths.",
          "- get_examples: on-brand copy for a landing hero, a social post and an email, and what the audit says to do and not do.",
          "- propose_correction: if the brand looks wrong or incomplete, propose a change; its owner approves it in the showroom.",
        ].join("\n"),
      ].filter(Boolean).join("\n\n");
    },
  },
  {
    name: "get_tokens",
    description: "Get a company's design tokens as code to paste in: CSS custom properties, JSON, or a Tailwind v4 theme. Use them instead of typing colors, fonts, sizes, radii or easing by hand.",
    inputSchema: {
      type: "object",
      properties: {
        host: { type: "string", description: "Company domain" },
        format: { type: "string", enum: ["css", "json", "tailwind"], description: "css: custom properties on :root. json: W3C Design Tokens (DTCG). tailwind: an @theme block for Tailwind v4." },
      },
      required: ["host", "format"],
    },
    run: async (args) => {
      const format = String(args.format ?? "");
      // Own keys only: "constructor" or "__proto__" are no formats.
      if (!Object.hasOwn(TOKENS, format)) throw new Error('Say format "css", "json" or "tailwind".');
      const { h, repo } = await brandFor(args);
      const { file, build } = TOKENS[format as keyof typeof TOKENS];
      // The written file wins; until it exists, the exporter that writes it builds the same answer from the brand.
      return (await readFile(within(repoDir(h), file), "utf8").catch(() => "")) || build(repo.brand);
    },
  },
  {
    name: "get_assets",
    description: "Get a company's logo, its mascot with every state and when to use it, and its pictures. Each image comes with a URL on the inherit web app and its path in the context repository.",
    inputSchema: { type: "object", properties: { host: { type: "string", description: "Company domain" } }, required: ["host"] },
    run: async (args) => {
      const { h, repo } = await brandFor(args);
      const { brand, visuals } = repo;
      const dir = repoDir(h);
      // The version in the URL makes a picture reload after a correction, as on the showroom.
      const at = (p: string) => `${WEB}/api/brands/${h}/file?path=${encodeURIComponent(p)}&v=${brand.version}\n  ${p}`;
      // What SKILL.md gives, from the same sources: states only while they belong to this mascot.
      const assets = await readRepoAssets(dir, brand);
      // The captured markup can carry scripts; only the repository's cleaned file goes out, and an image only from the web.
      const logoFile = await readFile(within(dir, "brand", "logo.svg"), "utf8").catch(() => "");
      // The logo brand/logo.svg was written from, so the label and the file name the same one.
      const svgLogo = logoSource(brand);
      const shownLogo = brand.assets.logos.find((l) => l.kind === "img" && /^https?:\/\/\S+$/.test(l.src ?? ""));
      const ground = (on: string) => (on === "any" ? "any background" : `${on} backgrounds`);
      const mascot = brand.assets.mascot;
      const states = assets.mascot?.states.map((s) => {
        const file = assets.mascot?.drawn.find((d) => d.name === s.name)?.file;
        const when = (s.when || s.expression).replace(/\s+/g, " ").trim();
        return `- ${s.name}${when ? `: ${when}` : ""}${file ? `\n  ${at(file)}` : ""}`;
      });
      const pictures = (visuals?.visuals ?? []).filter((v) => !v.error && v.kind !== "mascot");
      return [
        `# Assets of ${brand.identity.name} (brand v${brand.version})`,
        `Every image below has its URL on the web app, then its path in the context repository at ${dir}.`,
        `## Logo\n\n${
          logoFile.trim()
            ? `SVG for ${ground(svgLogo?.onBackground ?? "any")}:\n  ${at("brand/logo.svg")}\n\n\`\`\`svg\n${logoFile.trim()}\n\`\`\``
            : shownLogo
              ? `Image for ${ground(shownLogo.onBackground)}: ${shownLogo.src}`
              : "No logo file in the repository; use the one on the company's website."
        }`,
        mascot
          ? [
              `## Mascot: ${mascot.name}`,
              `${visuals?.mascot.concept ?? ""} ${mascot.personality}`.trim(),
              mascot.images[0] ? `Main picture:\n  ${at(mascot.images[0].path)}` : "",
              states?.length
                ? `### States\n\nShow the one that matches the moment. Forms, sizes, rules and motion are in brand/mascot-concept.md.\n\n${states.join("\n")}`
                : `No states for ${mascot.name} yet.`,
            ].filter(Boolean).join("\n\n")
          : "## Mascot\n\nNone chosen yet.",
        `## Pictures\n\n${pictures.map((v) => `- ${v.title} (${v.kind})\n  ${at(`brand/${v.file}`)}`).join("\n") || "None drawn yet."}`,
      ].join("\n\n");
    },
  },
  {
    name: "get_examples",
    description: "Get examples to work from: on-brand copy for a landing hero, a social post and an email header, checked against the brand, and the brand audit of the website as what to do and what not to do.",
    inputSchema: { type: "object", properties: { host: { type: "string", description: "Company domain" } }, required: ["host"] },
    run: async (args) => {
      const { h, repo } = await brandFor(args);
      const { brand } = repo;
      const tp = await readFile(within(repoDir(h), "brand", "touchpoints.json"), "utf8").then((x) => JSON.parse(x) as Touchpoints, () => null);
      const block = (title: string, fields: [string, string][]) => `### ${title}\n\n${fields.map(([k, v]) => `- ${k}: ${v}`).join("\n")}`;
      const area = (a: string) => a[0].toUpperCase() + a.slice(1);
      const keep = brand.audit.filter((a) => a.kind === "intentional");
      // Drift and contradictions are both things the site does that work for the brand should not copy.
      const avoid = brand.audit.filter((a) => a.kind !== "intentional");
      return [
        `# Examples for ${brand.identity.name} (brand v${brand.version})`,
        tp
          ? [
              `## On-brand touchpoints\n\nWritten in the voice and checked: ${tp.check.verdict}${tp.check.fit === null ? "" : `, fit ${tp.check.fit}/100`}.${
                tp.key === copyKey(brand) ? "" : ` Written for v${tp.version}; the voice or rules changed since, so check it against them.`
              }`,
              block("Landing hero", [["Eyebrow", tp.hero.eyebrow], ["Headline", tp.hero.headline], ["Sub", tp.hero.sub], ["Button", tp.hero.cta]]),
              block("Social post", [["Headline", tp.social.headline], ["Body", tp.social.body], ["Tag", tp.social.tag]]),
              block("Email header", [["Subject", tp.email.subject], ["Preheader", tp.email.preheader], ["Headline", tp.email.headline], ["Body", tp.email.body], ["Button", tp.email.cta]]),
            ].join("\n\n")
          : "## On-brand touchpoints\n\nNot written yet: they are written the first time someone with access opens the showroom.",
        `## Do\n\nWhat the website does on purpose. Keep it.\n\n${keep.map((a) => `- ${area(a.area)}: ${a.finding} ${a.suggestion}`).join("\n") || "Nothing marked yet."}`,
        // An audit suggestion is advice for the website; it can differ from the tokens the brand settled on (a radius, a line height).
        `## Don't\n\nWhat drifted or contradicts itself on the website. Do not copy it. Where an Instead differs from get_tokens or brand/rules.md, the tokens and rules win; if the brand itself should change, use propose_correction.\n\n${
          avoid.map((a) => `- ${area(a.area)}, ${a.kind}: ${a.finding} Instead: ${a.suggestion}`).join("\n") || "Nothing found."
        }`,
      ].join("\n\n");
    },
  },
  {
    name: "check_output",
    description: "Check work against a company's brand before handing it over. Exact checks for colors, fonts and contrast, plus a judgment of tone and fit. The verdict is on-brand, fix (with what to change), or needs a human: then do not ship the work, hand it to the owner with propose_correction.",
    inputSchema: {
      type: "object",
      properties: {
        host: { type: "string", description: "Company domain" },
        markup: { type: "string", description: "HTML, CSS or SVG of the work" },
        text: { type: "string", description: "Copy of the work, if any" },
      },
      required: ["host"],
    },
    run: async (args) => {
      const { repo } = await brandFor(args);
      const result = await checkOutput(repo.brand, { markup: args.markup as string | undefined, text: args.text as string | undefined });
      return `${result.summary}\n\n${JSON.stringify({ verdict: result.verdict, reason: result.reason, exact: result.exact, judgment: result.judgment }, null, 2)}`;
    },
  },
  {
    name: "fix_output",
    description: "Check work against a company's brand and get it back rewritten on-brand, with the check run again on the result. The answer starts with the decision: on-brand, fixed (the rewrite is ready to use), or needs a person (do not ship it; hand it to the owner as the answer says). Then what changed, the rewritten text or markup, and both verdicts. Use when check_output says fix.",
    inputSchema: {
      type: "object",
      properties: {
        host: { type: "string", description: "Company domain" },
        markup: { type: "string", description: "HTML, CSS or SVG of the work" },
        text: { type: "string", description: "Copy of the work, if any" },
      },
      required: ["host"],
    },
    run: async (args) => {
      const { repo } = await brandFor(args);
      const draft = { markup: args.markup as string | undefined, text: args.text as string | undefined };
      const r = await inspect(repo.brand, draft, { fix: true });
      // The decision leads, so an agent never takes a draft the inspector gave to a person for one ready to ship.
      const decision = `Decision: ${r.decision.outcome}. ${r.decision.reason}`;
      if (r.decision.outcome === "on-brand") return `${decision} Nothing to change.\n\n${r.before.summary}`;
      const person = r.decision.outcome === "needs a person";
      // The same comment the showroom's inspector sends, about the draft the reason is about.
      const note = handoff(r.decision, decidedOn(r, draft.markup || draft.text || ""));
      const label = person ? "Proposed" : "Fixed";
      return [
        decision,
        person ? `Do not ship this yet: the owner decides. To hand it over, call propose_correction with section "${note.section}" and this text:\n${note.text}` : "",
        `Before: ${r.before.summary}`,
        r.after ? `After: ${r.after.summary}` : "",
        r.changes.length ? `Changes:\n${r.changes.map((c) => `- ${c}`).join("\n")}` : "",
        r.fixed?.text ? `${label} text${person ? ", not approved" : ""}:\n${r.fixed.text}` : "",
        r.fixed?.markup ? `${label} markup${person ? ", not approved" : ""}:\n${r.fixed.markup}` : "",
      ].filter(Boolean).join("\n\n");
    },
  },
  {
    name: "propose_correction",
    description: "Propose a change to the brand when your work shows it is wrong, incomplete or contradicts itself, e.g. 'links use the accent color, never browser-default blue'. It waits in the showroom as an open comment marked as an agent's, and changes nothing until the owner applies it: then it becomes a correction and a new brand version. This is how an agent changes a brand by default.",
    inputSchema: {
      type: "object",
      properties: {
        host: { type: "string", description: "Company domain" },
        text: { type: "string", description: "The change in plain words, up to 400 characters" },
        section: {
          type: "string",
          description: "The part of the showroom it is about, by its title: Hero, Guideline, Meet <mascot name>, <company name>, drawn, Touchpoints, Inspector, Audit, Rules agents follow, Context repository, Versions. Anything else is filed under Guideline.",
        },
      },
      required: ["host", "text"],
    },
    run: async (args) => {
      const { h, repo } = await brandFor(args);
      // A pin shows only on a title the page has, and the title leads the correction, so free text is not kept.
      const asked = typeof args.section === "string" ? args.section.trim().toLowerCase() : "";
      const section = sectionsOf(repo.brand, repo.visuals).find((s) => s.toLowerCase() === asked) ?? "Guideline";
      const input = parseComment({ section, text: args.text });
      if ("error" in input) throw new Error(input.error);
      // A comment, not a correction: only the owner's Apply in the showroom turns an agent's view into the brand.
      const comment = await addComment(repoDir(h), { ...input, author: { kind: "agent", name: agentName } });
      return [
        `Proposed to the owner of ${repo.brand.identity.name}, on ${comment.section}: "${comment.text}"`,
        `Nothing changes until the owner applies it in the showroom; then the brand gets a new version and get_brand returns it. Until then, keep to v${repo.brand.version}.`,
        `Showroom: ${WEB}/b/${h}`,
      ].join("\n");
    },
  },
  {
    name: "correct_brand",
    description: "Change the brand at once, in plain words, e.g. 'warmer neutrals' or 'never use pure black': the correction becomes a rule, the brand gets a new version every agent works from, and every picture is re-colored. Use it only when a person asked you to change the brand. When you notice something yourself, use propose_correction, so the owner decides.",
    inputSchema: {
      type: "object",
      properties: { host: { type: "string" }, instruction: { type: "string", description: "The correction in plain words" } },
      required: ["host", "instruction"],
    },
    run: async (args) => {
      const { h, repo } = await brandFor(args);
      const instruction = String(args.instruction ?? "").trim();
      if (!instruction) throw new Error("Say what to correct.");
      const correction = await applyCorrection(repo.brand, instruction);
      const saved = await saveBrandChange(h, correction.brand, { instruction, summary: correction.summary });
      const added = saved.rules.filter((r) => r.sinceVersion === saved.version).map((r) => `- ${r.text}`).join("\n");
      return `Brand ${saved.identity.name} is now v${saved.version}. ${correction.summary}\nNew rules:\n${added}\nShowroom: ${WEB}/b/${h}`;
    },
  },
  {
    name: "build_brand",
    description: "Build the brand and context repository for a company from its website URL. Takes a few minutes; a person chooses the mascot in the web app or in Slack. Needs the inherit web app running.",
    inputSchema: { type: "object", properties: { url: { type: "string", description: "Company website, e.g. qontext.ai" } }, required: ["url"] },
    run: async (args) => {
      const res = await fetch(`${WEB}/api/runs`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: String(args.url ?? "") }) });
      const body = (await res.json()) as { id?: string; host?: string; error?: string };
      if (!res.ok || !body.id) throw new Error(body.error ?? `HTTP ${res.status}`);
      return `Started building ${body.host}. Follow it at ${WEB}/run/${body.id}. When it is done, call get_brand with host "${body.host}".`;
    },
  },
];

function send(message: object) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

const rl = import.meta.main ? createInterface({ input: process.stdin }) : null;
rl?.on("line", async (line) => {
  if (!line.trim()) return;
  let msg: { id?: string | number; method?: string; params?: Record<string, unknown> };
  try {
    msg = JSON.parse(line);
  } catch {
    return send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
  }
  if (msg.id === undefined) return; // notifications need no answer
  const reply = (result: object) => send({ jsonrpc: "2.0", id: msg.id, result });
  const fail = (code: number, message: string) => send({ jsonrpc: "2.0", id: msg.id, error: { code, message } });
  switch (msg.method) {
    case "initialize": {
      const info = msg.params?.clientInfo as { name?: unknown } | undefined;
      if (typeof info?.name === "string") agentName = info.name;
      return reply({
        protocolVersion: (msg.params?.protocolVersion as string) ?? "2025-06-18",
        capabilities: { tools: {} },
        serverInfo: { name: "inherit", version: "0.1.0" },
        instructions: "Before creating anything a company shows to the outside world, call get_brand for its domain and follow it; get_tokens, get_assets and get_examples give you code, files and examples. Before handing work over, call check_output; if it says fix, call fix_output. If either says a person is needed, do not ship the work: hand it to the owner with propose_correction. If a person's feedback or your own work shows the brand is wrong or incomplete, call propose_correction: its owner decides. Call correct_brand only when a person asks you to change the brand itself.",
      });
    }
    case "ping":
      return reply({});
    case "tools/list":
      return reply({ tools: TOOLS.map(({ run: _r, ...t }) => t) });
    case "tools/call": {
      const tool = TOOLS.find((t) => t.name === msg.params?.name);
      if (!tool) return fail(-32602, `Unknown tool ${msg.params?.name}`);
      try {
        const text = await tool.run((msg.params?.arguments as Record<string, unknown>) ?? {});
        return reply({ content: [{ type: "text", text }] });
      } catch (e) {
        log(tool.name, (e as Error).message);
        return reply({ content: [{ type: "text", text: (e as Error).message }], isError: true });
      }
    }
    default:
      return fail(-32601, `Method not found: ${msg.method}`);
  }
});
if (rl) log(`ready (data in ${root}/data, web app ${WEB}${admin ? ", as the admin" : ""})`);
