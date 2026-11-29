// scripts/mcp.ts, tested here so `npm test` runs it. On brand folders of its own in a temporary folder: no key is
// set and no request leaves the process, so nothing reaches data/ or a paid model.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { sampleBrand } from "./brand/fixture.ts";
import type { Brand } from "./brand/schema.ts";
import type { CompanyContext } from "./context/schema.ts";
import { BrandStore } from "./store/db.ts";
import { readComments } from "./comments.ts";
import { tailwindCss, tokensCss, tokensJson } from "./tokens-export.ts";
import { renderAgentFiles } from "./context/render.ts";

for (const name of ["GEMINI_API_KEY", "TAVILY_API_KEY", "F13_API_KEY", "INHERIT_ACCESS_CODE", "INHERIT_URL"]) delete process.env[name];
process.env.GEMINI_API_KEY = "offline";
const answers: string[] = [];
globalThis.fetch = (async () => {
  const text = answers.shift();
  if (text === undefined) throw new Error("offline: no answer left");
  return Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
}) as typeof fetch;
const work = await mkdtemp(path.join(tmpdir(), "inherit-mcp-"));
process.chdir(work);

const fact = (text: string) => ({ text, source: "https://acme.com/", confidence: 1 });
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

const acme: Brand = {
  ...sampleBrand,
  identity: { ...sampleBrand.identity, slug: "acme", name: "Acme", sourceUrl: "https://acme.com/" },
  version: "1.1",
  parentVersion: "1.0",
  assets: {
    ...sampleBrand.assets,
    // As captured from the site: markup that runs, and an image as a data: URL.
    logos: [{ kind: "svg", svg: '<svg onload="alert(1)"><path d="M0 0h8v8z"/></svg>', onBackground: "light" }, { kind: "img", src: "data:image/png;base64,AAAA", onBackground: "any" }],
    mascot: { name: "Kit", personality: "Calm and exact.", images: [{ expression: "calm", path: "brand/mascot/kit.png" }] },
  },
  audit: [{ area: "layout", kind: "drift", finding: "Radii drift.", evidence: "5px and 8px", suggestion: "Normalize 5px outliers to 8px." }],
};
const hidden: Brand = { ...sampleBrand, identity: { ...sampleBrand.identity, slug: "hidden", name: "Hidden", sourceUrl: "https://hidden.example/" } };

const dirOf = (host: string) => path.join(work, "data", "context", host);
async function repo(host: string, brand: Brand) {
  await mkdir(path.join(dirOf(host), "brand"), { recursive: true });
  await writeFile(path.join(dirOf(host), "brand.json"), JSON.stringify(brand));
  await writeFile(path.join(dirOf(host), "company.json"), JSON.stringify(company));
}
await repo("acme.com", acme);
await repo("hidden.example", hidden);
// The repository's own logo file, written through its cleaner.
await writeFile(path.join(dirOf("acme.com"), "brand", "logo.svg"), '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0h8v8z"/></svg>\n');
await writeFile(path.join(dirOf("acme.com"), "visuals.json"), JSON.stringify({
  mascot: { name: "Kit", concept: "A small owl.", personality: "Calm and exact." },
  visuals: [{ id: "v1", title: "Where Acme roasts", kind: "chart", request: "", basedOn: "", checkScore: null, file: "visuals/map.svg" }],
}));
const guideline = (version: string) => JSON.stringify({
  key: "k",
  version,
  generatedAt: "",
  guideline: {},
  concept: { states: [{ name: "Calm", when: "Most of the time.", expression: "eyes half closed" }] },
  states: [{ name: "Calm", file: "brand/mascot/states/1-calm.png" }],
});
await writeFile(path.join(dirOf("acme.com"), "brand", "guideline.json"), guideline("1.1"));
await mkdir(path.join(work, "data", "owners"), { recursive: true });
await writeFile(path.join(work, "data", "owners", "hidden.example.json"), JSON.stringify({ host: "hidden.example", keyHash: "0".repeat(64), firstName: "A", lastName: "B", email: "a@b.example", createdAt: "" }));

const mcpUrl = new URL("../../scripts/mcp.ts", import.meta.url).href;
type Tools = (typeof import("../../scripts/mcp.ts"))["TOOLS"];
const { TOOLS } = await import("../../scripts/mcp.ts");
// The same server as started by a client whose MCP config passes the access code.
process.env.INHERIT_ACCESS_CODE = "the-admin-code";
const adminTools = ((await import(`${mcpUrl}?admin`)) as { TOOLS: Tools }).TOOLS;
delete process.env.INHERIT_ACCESS_CODE;

const tool = (name: string, tools: Tools = TOOLS) => {
  const found = tools.find((t) => t.name === name);
  assert.ok(found, name);
  return found;
};
const call = (name: string, args: Record<string, unknown> = {}, tools: Tools = TOOLS) => tool(name, tools).run(args);

test("a private showroom is not listed, and every tool answers for it as for a brand that does not exist", async () => {
  assert.match(await call("list_brands"), /acme\.com/);
  assert.doesNotMatch(await call("list_brands"), /hidden/);
  const asks: [string, Record<string, unknown>][] = [
    ["get_brand", {}], ["get_tokens", { format: "css" }], ["get_assets", {}], ["get_examples", {}], ["check_output", { text: "Hi" }],
    ["fix_output", { text: "Hi" }], ["propose_correction", { text: "Warmer greys" }], ["correct_brand", { instruction: "Warmer greys" }],
  ];
  for (const [name, args] of asks) await assert.rejects(call(name, { host: "hidden.example", ...args }), /^Error: No brand for hidden\.example yet\. Use build_brand\.$/, name);
  assert.ok(!existsSync(path.join(dirOf("hidden.example"), "brand", "comments.json")), "no proposal was filed");
  assert.equal(answers.length, 0, "no model was asked");
});

test("a client whose own MCP config passes the access code is the admin and sees private showrooms", async () => {
  assert.match(await call("list_brands", {}, adminTools), /hidden\.example: Hidden/);
  assert.match(await call("get_tokens", { host: "hidden.example", format: "css" }, adminTools), /--color-text: #1b1a17;/);
});

test("get_tokens answers in the shared exporter's names until the files exist, then with the files", async () => {
  assert.equal(await call("get_tokens", { host: "acme.com", format: "css" }), tokensCss(acme));
  assert.equal(await call("get_tokens", { host: "acme.com", format: "tailwind" }), tailwindCss(acme));
  assert.equal(await call("get_tokens", { host: "acme.com", format: "json" }), tokensJson(acme));
  // Tailwind's spacing stays 4px a step: a brand --spacing would rescale every p-* and gap-* class.
  assert.doesNotMatch(await call("get_tokens", { host: "acme.com", format: "tailwind" }), /--spacing:/);
  await writeFile(path.join(dirOf("acme.com"), "brand", "tokens.css"), "/* written */\n");
  assert.equal(await call("get_tokens", { host: "acme.com", format: "css" }), "/* written */\n");
  await rm(path.join(dirOf("acme.com"), "brand", "tokens.css"));
  for (const format of ["constructor", "__proto__", "toString", "scss", undefined]) {
    await assert.rejects(call("get_tokens", { host: "acme.com", format }), /Say format "css", "json" or "tailwind"/, String(format));
  }
});

test("get_assets hands out the repository's cleaned logo, never the captured markup, and an image only from the web", async () => {
  const withFile = await call("get_assets", { host: "acme.com" });
  assert.match(withFile, /SVG for light backgrounds:\n {2}http:\/\/localhost:3010\/api\/brands\/acme\.com\/file\?path=brand%2Flogo\.svg&v=1\.1\n {2}brand\/logo\.svg/);
  assert.match(withFile, /<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"><path d="M0 0h8v8z"\/><\/svg>/);
  assert.doesNotMatch(withFile, /onload|data:image/);

  await rm(path.join(dirOf("acme.com"), "brand", "logo.svg"));
  const without = await call("get_assets", { host: "acme.com" });
  assert.match(without, /## Logo\n\nNo logo file in the repository; use the one on the company's website\./);
  assert.doesNotMatch(without, /onload|data:image/);

  const shown: Brand = { ...acme, assets: { ...acme.assets, logos: [...acme.assets.logos, { kind: "img", src: "https://acme.com/logo.png", onBackground: "dark" }] } };
  await writeFile(path.join(dirOf("acme.com"), "brand.json"), JSON.stringify(shown));
  assert.match(await call("get_assets", { host: "acme.com" }), /Image for dark backgrounds: https:\/\/acme\.com\/logo\.png/);
  await writeFile(path.join(dirOf("acme.com"), "brand.json"), JSON.stringify(acme));
});

test("get_assets shows the mascot's states only while they belong to the current mascot, as SKILL.md does", async () => {
  const fits = await call("get_assets", { host: "acme.com" });
  assert.match(fits, /### States[\s\S]*- Calm: Most of the time\.\n {2}http:\/\/localhost:3010\/api\/brands\/acme\.com\/file\?path=brand%2Fmascot%2Fstates%2F1-calm\.png&v=1\.1\n {2}brand\/mascot\/states\/1-calm\.png/);
  assert.match(fits, /- Where Acme roasts \(chart\)\n {2}.*path=brand%2Fvisuals%2Fmap\.svg/);

  // The concept was written for v1.0, when the mascot was another picture: its states show another character.
  const store = new BrandStore(path.join(work, "data", "hausstil.sqlite"));
  store.insert({ ...acme, version: "1.0", parentVersion: null, assets: { ...acme.assets, mascot: { ...acme.assets.mascot!, images: [{ expression: "calm", path: "brand/mascot/old.png" }] } } });
  store.close();
  await writeFile(path.join(dirOf("acme.com"), "brand", "guideline.json"), guideline("1.0"));
  const stale = await call("get_assets", { host: "acme.com" });
  assert.doesNotMatch(stale, /### States|1-calm/);
  assert.match(stale, /No states for Kit yet\./);
  await writeFile(path.join(dirOf("acme.com"), "brand", "guideline.json"), guideline("1.1"));
});

test("get_brand hands out the mascot concept only while it belongs to the current mascot, as get_assets and SKILL.md decide", async () => {
  const concept = path.join(dirOf("acme.com"), "brand", "mascot-concept.md");
  await writeFile(concept, "# Kit: mascot concept for Acme\n\nA small owl.\n");
  assert.match(await call("get_brand", { host: "acme.com" }), /# Kit: mascot concept for Acme/);

  // The guideline was written for v1.0, whose mascot was another picture: the concept on disk describes that character.
  const store = new BrandStore(path.join(work, "data", "hausstil.sqlite"));
  if (!store.get("acme", "1.0")) store.insert({ ...acme, version: "1.0", parentVersion: null, assets: { ...acme.assets, mascot: { ...acme.assets.mascot!, images: [{ expression: "calm", path: "brand/mascot/old.png" }] } } });
  store.close();
  await writeFile(concept, "# Tex: mascot concept for Acme\n\nA tall heron.\n");
  await writeFile(path.join(dirOf("acme.com"), "brand", "guideline.json"), guideline("1.0"));
  try {
    const stale = await call("get_brand", { host: "acme.com" });
    assert.doesNotMatch(stale, /mascot concept|heron/);
    assert.match(stale, /## Tokens \(v1\.1\)/, "the rest of the brand still comes");
    assert.match(await call("get_assets", { host: "acme.com" }), /No states for Kit yet\./);
  } finally {
    await writeFile(path.join(dirOf("acme.com"), "brand", "guideline.json"), guideline("1.1"));
    await rm(concept);
  }
});

test("get_assets names the background of the logo brand/logo.svg is written from, as SKILL.md does", async () => {
  // A logo from a CSS data: URL often starts with an XML declaration; this one is white, for dark backgrounds.
  const xml: Brand = { ...acme, assets: { ...acme.assets, logos: [{ kind: "svg", svg: '<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"><path fill="#fff" d="M0 0h8v8z"/></svg>', onBackground: "dark" }] } };
  const files = renderAgentFiles(xml);
  assert.ok(files["brand/logo.svg"], "the cleaner keeps it");
  assert.match(files["skills/on-brand/SKILL.md"], /`brand\/logo\.svg`, made for dark backgrounds/);
  await writeFile(path.join(dirOf("acme.com"), "brand.json"), JSON.stringify(xml));
  await writeFile(path.join(dirOf("acme.com"), "brand", "logo.svg"), files["brand/logo.svg"]);
  try {
    const out = await call("get_assets", { host: "acme.com" });
    assert.match(out, /## Logo\n\nSVG for dark backgrounds:\n/);
    assert.doesNotMatch(out, /any background/);
  } finally {
    await writeFile(path.join(dirOf("acme.com"), "brand.json"), JSON.stringify(acme));
    await rm(path.join(dirOf("acme.com"), "brand", "logo.svg"));
  }
});

test("a proposal reaches a showroom its owner keeps watching: the comment layer also reloads every 15 s while the page is visible", async () => {
  // node --test cannot run a .tsx file, so this checks the wiring in CommentLayer's effect.
  const src = await readFile(new URL("../components/showroom/CommentLayer.tsx", import.meta.url), "utf8");
  const effect = src.slice(src.indexOf("const poll = window.setInterval("), src.indexOf("}, [change, reload]);"));
  assert.match(effect, /^const poll = window\.setInterval\(\(\) => \{\s*if \(document\.visibilityState === "visible"\) void reload\(\);\s*\}, 15_000\);/);
  assert.match(effect, /return \(\) => \{\s*window\.clearInterval\(poll\);/, "and stops with the page");
});

test("get_examples says the tokens and rules win where an audit suggestion differs from them", async () => {
  const out = await call("get_examples", { host: "acme.com" });
  assert.match(out, /Where an Instead differs from get_tokens or brand\/rules\.md, the tokens and rules win; if the brand itself should change, use propose_correction\./);
  assert.match(out, /- Layout, drift: Radii drift\. Instead: Normalize 5px outliers to 8px\./);
});

test("get_brand no longer promises the audit, and says get_examples carries it", () => {
  assert.doesNotMatch(tool("get_brand").description, /rules and the brand audit/);
  assert.match(tool("get_brand").description, /The audit of its website comes with get_examples\./);
  assert.match(tool("get_examples").description, /audit/);
});

test("propose_correction files a proposal under one of the showroom's own titles, so its pin shows", async () => {
  const filed = async (section: unknown) => {
    await call("propose_correction", { host: "acme.com", text: `Proposal on ${String(section)}`, section });
    return (await readComments(dirOf("acme.com"))).at(-1);
  };
  assert.equal((await filed("rules agents follow"))?.section, "Rules agents follow");
  assert.equal((await filed(" MEET KIT "))?.section, "Meet Kit");
  assert.equal((await filed("acme, drawn"))?.section, "Acme, drawn");
  assert.equal((await filed("inspector"))?.section, "Inspector");
  for (const other of ["Voice", "Mascot", "<b>Hero</b>", undefined, 42]) assert.equal((await filed(other))?.section, "Guideline", String(other));
  assert.deepEqual((await readComments(dirOf("acme.com"))).at(-1)?.author, { kind: "agent" });
  // An agent retrying the same call gets the same open proposal back.
  const before = (await readComments(dirOf("acme.com"))).length;
  assert.match(await call("propose_correction", { host: "acme.com", text: "Proposal on Voice", section: "Guideline" }), /on Guideline: "Proposal on Voice"/);
  assert.equal((await readComments(dirOf("acme.com"))).length, before);
  assert.match(tool("propose_correction").description + JSON.stringify(tool("propose_correction").inputSchema), /Rules agents follow, Context repository, Versions/);
});

const markup = `<p style="color:#ff2d95;font-family:'Comic Sans MS'">BUY NOW!!!</p>`;
const rewrite = JSON.stringify({ markup: `<p style="color:#1b1a17;font-family:Inter">Your first cup, ready early.</p>`, changes: ["Calmer copy in Roast and Inter."] });
const judged = (score: number, findings: object[] = []) => JSON.stringify({ score, confidence: 0.9, findings });

test("fix_output leads with the inspector's decision, and a draft a person decides is not handed back as ready", async () => {
  answers.push(judged(75, [{ area: "offer", issue: "It announces a sale the brand may not run.", fix: "Announce sales only when the owner confirms them.", settledBy: "person" }]), rewrite, judged(88));
  const person = await call("fix_output", { host: "acme.com", markup });
  assert.match(person, /^Decision: needs a person\. Only the company can decide this, not a rewrite: It announces a sale the brand may not run\./);
  assert.match(person, /Do not ship this yet: the owner decides\. To hand it over, call propose_correction with section "Inspector" and this text:\nOnly the company can decide this, not a rewrite: It announces a sale the brand may not run\. If applied, agents follow: Announce sales only when the owner confirms them\. Draft: "BUY NOW!!!"/);
  assert.match(person, /Proposed markup, not approved:\n<p style="color:#1b1a17;font-family:Inter, system-ui, sans-serif">Your first cup, ready early\.<\/p>/);
  assert.doesNotMatch(person, /Fixed markup|Already on-brand/);

  answers.push(judged(35, [{ area: "voice", issue: "Shouting.", fix: "Calm down.", settledBy: "rewrite" }]), rewrite, judged(88));
  const fixed = await call("fix_output", { host: "acme.com", markup });
  assert.match(fixed, /^Decision: fixed\. The rewrite passes the same check: 2 exact errors fixed, and tone and fit went from 35 to 88 of 100\./);
  assert.match(fixed, /\n\nFixed markup:\n<p style="color:#1b1a17/);
  assert.doesNotMatch(fixed, /Do not ship|Proposed/);

  answers.push(judged(90));
  const clean = await call("fix_output", { host: "acme.com", text: "Your first cup, ready before the city is." });
  assert.match(clean, /^Decision: on-brand\. The exact checks pass, and tone and fit score 90 of 100\. Nothing to change\./);

  // The rewrite fails, but a person was going to decide anyway: the decision still comes back, with nothing to ship.
  answers.push(judged(75, [{ area: "claims", issue: "It calls itself the best.", fix: "Drop the claim.", settledBy: "person" }]), "not json");
  const failed = await call("fix_output", { host: "acme.com", text: "The best coffee in the world." });
  assert.match(failed, /^Decision: needs a person\./);
  assert.match(failed, /Draft: "The best coffee in the world\."/);
  assert.doesNotMatch(failed, /Proposed|Fixed/);
  assert.equal(answers.length, 0);
});

test("check_output names the reason for its verdict in the data too", async () => {
  answers.push(judged(90));
  const out = await call("check_output", { host: "acme.com", text: "Your first cup, ready before the city is." });
  const data = JSON.parse(out.slice(out.indexOf("\n\n{") + 2)) as { verdict: string; reason: string };
  assert.equal(data.verdict, "on-brand");
  assert.equal(data.reason, "The exact checks pass, and tone and fit score 90 of 100.");
});

/** The server as a client starts it: its own folder with a .env, over stdin and stdout. */
async function listOverStdio(root: string, env: NodeJS.ProcessEnv): Promise<string> {
  const child = spawn(process.execPath, [path.join(root, "scripts", "mcp.ts")], { cwd: tmpdir(), env, stdio: ["pipe", "pipe", "ignore"] });
  const lines: string[] = [];
  let buffer = "";
  const done = new Promise<void>((resolve, reject) => {
    child.on("error", reject);
    child.stdout.on("data", (chunk: Buffer) => {
      buffer += chunk.toString();
      for (let i = buffer.indexOf("\n"); i >= 0; i = buffer.indexOf("\n")) {
        lines.push(buffer.slice(0, i));
        buffer = buffer.slice(i + 1);
      }
      if (lines.length >= 2) resolve();
    });
  });
  child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { clientInfo: { name: "test" } } })}\n`);
  child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "list_brands", arguments: {} } })}\n`);
  await done;
  child.kill();
  return (JSON.parse(lines[1]) as { result: { content: { text: string }[] } }).result.content[0].text;
}

test("over stdio, the admin is whoever the client's own config makes it, never the repository's .env", async () => {
  // A checkout of its own: this script, the real src/, and a .env that holds the access code.
  const root = await mkdtemp(path.join(tmpdir(), "inherit-mcp-root-"));
  await mkdir(path.join(root, "scripts"));
  await copyFile(new URL(mcpUrl), path.join(root, "scripts", "mcp.ts"));
  await symlink(path.resolve(import.meta.dirname, ".."), path.join(root, "src"));
  await writeFile(path.join(root, ".env"), "INHERIT_ACCESS_CODE=kept-in-the-repository\n");
  for (const host of ["acme.com", "hidden.example"]) {
    await mkdir(path.join(root, "data", "context", host), { recursive: true });
    for (const f of ["brand.json", "company.json"]) await copyFile(path.join(dirOf(host), f), path.join(root, "data", "context", host, f));
  }
  await mkdir(path.join(root, "data", "owners"));
  await copyFile(path.join(work, "data", "owners", "hidden.example.json"), path.join(root, "data", "owners", "hidden.example.json"));

  const env = { NODE_ENV: "test" as const, PATH: process.env.PATH, HOME: process.env.HOME };
  const plain = await listOverStdio(root, env);
  assert.match(plain, /acme\.com/);
  assert.doesNotMatch(plain, /hidden/);
  assert.match(await listOverStdio(root, { ...env, INHERIT_ACCESS_CODE: "from-the-client-config" }), /hidden\.example: Hidden/);
  assert.equal(await readFile(path.join(root, ".env"), "utf8"), "INHERIT_ACCESS_CODE=kept-in-the-repository\n");
});
