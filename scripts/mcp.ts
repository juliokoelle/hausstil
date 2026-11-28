// inherit as an MCP server (stdio). Agents read a company's brand, check their work against it,
// correct it, or build a new one. Minimal JSON-RPC over stdin/stdout, no framework.
// Claude Code: claude mcp add inherit -- node /absolute/path/to/hausstil/scripts/mcp.ts
import path from "node:path";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createInterface } from "node:readline";

const root = path.join(import.meta.dirname, "..");
process.chdir(root);
if (existsSync(path.join(root, ".env"))) process.loadEnvFile(path.join(root, ".env"));

const { listRepos, loadRepo, validHost } = await import("../src/lib/repo.ts");
const { checkOutput } = await import("../src/lib/check/judge.ts");
const { inspect } = await import("../src/lib/check/fix.ts");
const { applyCorrection } = await import("../src/lib/brand/correct.ts");
const { saveBrandChange } = await import("../src/lib/repo-write.ts");
const { repoDir } = await import("../src/lib/pipeline.ts");
const { within } = await import("../src/lib/paths.ts");

const WEB = process.env.INHERIT_URL ?? "http://localhost:3010";
const log = (...a: unknown[]) => console.error("[inherit-mcp]", ...a); // stdout is the protocol

type Tool = { name: string; description: string; inputSchema: object; run: (args: Record<string, unknown>) => Promise<string> };

const host = (args: Record<string, unknown>) => {
  const h = String(args.host ?? "").toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  if (!validHost(h)) throw new Error(`Unknown host "${args.host}". Use list_brands.`);
  return h;
};

const TOOLS: Tool[] = [
  {
    name: "list_brands",
    description: "List the companies whose brand inherit knows, with version and one-line description.",
    inputSchema: { type: "object", properties: {} },
    run: async () => {
      const repos = await listRepos();
      if (!repos.length) return "No brands yet. Use build_brand with a company URL.";
      return repos.map((r) => `- ${r.host}: ${r.name} (v${r.version}), ${r.oneLine}`).join("\n");
    },
  },
  {
    name: "get_brand",
    description: "Get a company's brand before creating anything for it: how to work on-brand, colors, typography, motion, voice, rules and the brand audit. Call this first, then follow it exactly.",
    inputSchema: { type: "object", properties: { host: { type: "string", description: "Company domain, e.g. qontext.ai" } }, required: ["host"] },
    run: async (args) => {
      const h = host(args);
      const dir = repoDir(h);
      const read = (f: string) => readFile(within(dir, f), "utf8").catch(() => "");
      const repo = await loadRepo(h);
      if (!repo) throw new Error(`No brand for ${h} yet. Use build_brand.`);
      const t = repo.brand.tokens;
      const tokens = { colors: t.colors, typography: t.typography, spacing: t.spacing, radii: t.radii, motion: t.motion, gradients: t.gradients, material: t.material };
      return [
        await read("skills/on-brand/SKILL.md"),
        await read("brand/guideline.md"),
        await read("brand/voice.md"),
        await read("brand/rules.md"),
        await read("brand/mascot-concept.md"),
        `## Tokens (v${repo.brand.version})\n\n\`\`\`json\n${JSON.stringify(tokens, null, 2)}\n\`\`\``,
        `Showroom: ${WEB}/b/${h}`,
      ].filter(Boolean).join("\n\n");
    },
  },
  {
    name: "check_output",
    description: "Check work against a company's brand before handing it over. Exact checks for colors, fonts and contrast, plus a judgment of tone and fit. The verdict is on-brand, fix (with what to change), or needs a human.",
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
      const repo = await loadRepo(host(args));
      if (!repo) throw new Error("No brand for this host yet.");
      const result = await checkOutput(repo.brand, { markup: args.markup as string | undefined, text: args.text as string | undefined });
      return `${result.summary}\n\n${JSON.stringify({ verdict: result.verdict, exact: result.exact, judgment: result.judgment }, null, 2)}`;
    },
  },
  {
    name: "fix_output",
    description: "Check work against a company's brand and get it back rewritten on-brand, with the check run again on the result. Returns the fixed text or markup, what changed, and both verdicts. Use when check_output says fix.",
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
      const repo = await loadRepo(host(args));
      if (!repo) throw new Error("No brand for this host yet.");
      const r = await inspect(repo.brand, { markup: args.markup as string | undefined, text: args.text as string | undefined }, { fix: true });
      if (!r.fixed) return `Already on-brand. ${r.before.summary}`;
      return [
        `Before: ${r.before.summary}`,
        `After: ${r.after?.summary ?? ""}`,
        `Changes:\n${r.changes.map((c) => `- ${c}`).join("\n")}`,
        r.fixed.text ? `Fixed text:\n${r.fixed.text}` : "",
        r.fixed.markup ? `Fixed markup:\n${r.fixed.markup}` : "",
      ].filter(Boolean).join("\n\n");
    },
  },
  {
    name: "correct_brand",
    description: "Correct the brand in plain words, e.g. 'warmer neutrals' or 'never use pure black'. The correction becomes a rule, the brand gets a new version, and every picture is re-colored. Use when a person corrects your on-brand work.",
    inputSchema: {
      type: "object",
      properties: { host: { type: "string" }, instruction: { type: "string", description: "The correction in plain words" } },
      required: ["host", "instruction"],
    },
    run: async (args) => {
      const h = host(args);
      const repo = await loadRepo(h);
      if (!repo) throw new Error("No brand for this host yet.");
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

const rl = createInterface({ input: process.stdin });
rl.on("line", async (line) => {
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
    case "initialize":
      return reply({
        protocolVersion: (msg.params?.protocolVersion as string) ?? "2025-06-18",
        capabilities: { tools: {} },
        serverInfo: { name: "inherit", version: "0.1.0" },
        instructions: "Before creating anything a company shows to the outside world, call get_brand for its domain and follow it. Before handing work over, call check_output; if it says fix, call fix_output. When a person corrects on-brand work, call correct_brand.",
      });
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
log(`ready (data in ${root}/data, web app ${WEB})`);
