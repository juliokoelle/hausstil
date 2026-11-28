import { after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { BrandStore } from "./store/db.ts";
import { sampleBrand } from "./brand/fixture.ts";
import type { Brand } from "./brand/schema.ts";

// repo.ts finds data/ in the folder it is loaded from: a temporary one here, never the real brands.
const cwd = process.cwd();
const root = await mkdtemp(path.join(tmpdir(), "inherit-repo-"));
process.chdir(root);
const { isOwnerOnly, loadRepo, parseChanges, readRepoFile, validHost } = await import("./repo.ts");
after(async () => {
  process.chdir(cwd);
  await rm(root, { recursive: true, force: true });
});

const fact = { text: "Makes things.", source: "https://acme.com/", confidence: 1 };
const company = {
  overview: { whatTheyDo: fact, category: fact, mission: null, founded: null, headquarters: null, stage: null },
  products: [],
  pricing: { model: null, plans: [] },
  customers: { idealCustomer: fact, named: [], proofPoints: [] },
  positioning: { differentiators: [], competitors: [], outsideView: [] },
  people: [],
  messaging: { pillars: [], wordsTheyUse: [], wordsTheyAvoid: [], claims: [] },
  openQuestions: [],
};

async function brandFolder(host: string, brand: Brand): Promise<string> {
  const dir = path.join(root, "data", "context", host);
  await mkdir(path.join(dir, "brand"), { recursive: true });
  await writeFile(path.join(dir, "brand.json"), JSON.stringify(brand));
  await writeFile(path.join(dir, "company.json"), JSON.stringify(company));
  return dir;
}

test("changes.md entries become version, correction and summary", () => {
  const md = `# Changes\n\nEvery correction becomes a rule and a new version.\n\n## v1.7 · 2026-11-28 19:02\n\n- Correction: "warmer"\n- Neutrals moved toward a warm grey.\n\n## v1.8 · 2026-11-28 19:05\n\n- Correction: "never use pure black"\n- Text now uses ink #1f232b.\n`;
  assert.deepEqual(parseChanges(md), [
    { version: "1.7", instruction: "warmer", summary: "Neutrals moved toward a warm grey." },
    { version: "1.8", instruction: "never use pure black", summary: "Text now uses ink #1f232b." },
  ]);
});

test("hosts that could escape the data folder are refused", () => {
  assert.equal(validHost("qontext.ai"), true);
  assert.equal(validHost("../etc"), false);
  assert.equal(validHost("a/b"), false);
});

test("a showroom lists and reads only its own host's versions, even under a slug another host shares", async () => {
  // Both hosts got the slug "acme" from their first label, as every brand did before slugFor.
  const at = (url: string, extra = false): Brand => {
    const b = structuredClone(sampleBrand);
    if (extra) b.tokens.colors.push({ hex: "#123456", name: "Teal", role: "accent", usage: "Links" });
    return { ...b, identity: { ...b.identity, slug: "acme", sourceUrl: url } };
  };
  const store = new BrandStore(path.join(root, "data", "hausstil.sqlite"));
  store.saveNewVersion(at("https://acme.com/"));
  const theirs = store.saveNewVersion(at("https://acme.example.net/", true));
  const ours = store.saveNewVersion(at("https://acme.com/", true));
  store.close();
  const dir = await brandFolder("acme.com", ours);
  await writeFile(path.join(dir, "changes.md"), `# Changes\n\n## v1.2 · 2026-11-29 10:00\n\n- Correction: "add teal"\n- Teal for links.\n`);
  await brandFolder("acme.example.net", theirs);

  const repo = await loadRepo("acme.com");
  assert.deepEqual(repo?.versions.map((v) => v.version), ["1.2", "1.0"]);
  // With the other host's v1.1 in the history, teal would look like it came from the site.
  assert.deepEqual(repo?.origins.colors["#123456"], { kind: "correction", version: "1.2", instruction: "add teal" });
  assert.deepEqual((await loadRepo("acme.example.net"))?.versions.map((v) => v.version), ["1.1"]);
});

test("comments are the owner's: no spelling of their path opens them for anyone else", async () => {
  const dir = path.join(root, "data", "context", "notes.example", "brand");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, "comments.json"), "[]");
  await writeFile(path.join(dir, "comments.md"), "# Comments");
  await writeFile(path.join(dir, "voice.md"), "# Voice");
  // A Mac's disk ignores case and reads "ſ" as "s"; on Linux those spellings simply do not exist.
  for (const p of ["brand/comments.json", "brand/comments.md", "./brand/comments.json", "brand//comments.md", "brand/./comments.json", "company/../brand/comments.json", "BRAND/Comments.md", "brand/comment\u017F.json"]) {
    assert.equal(await readRepoFile("notes.example", p), null, p);
  }
  assert.equal((await readRepoFile("notes.example", "brand/comments.md", { authorized: true }))?.body.toString(), "# Comments");
  assert.equal((await readRepoFile("notes.example", "brand/voice.md"))?.body.toString(), "# Voice");
});

test("only the comment files are left out of the repository list for visitors", () => {
  assert.equal(isOwnerOnly("brand/comments.md"), true);
  assert.equal(isOwnerOnly("brand/comments.json"), true);
  assert.equal(isOwnerOnly("brand/voice.md"), false);
  assert.equal(isOwnerOnly("comments.md"), false);
});
