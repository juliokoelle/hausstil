// Usage: node scripts/flatten.ts <domain> [--studio]
// Publishes a finished demo brand as its first version: the current state becomes v1.0 and the
// version history, changes.md and (with --studio) the studio's round numbers and notes are cleared.
// Only this domain's versions go; another domain that shares the slug keeps its own.
// Only for demo data; it cannot be undone, so back up data/ first.
import { readFile, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
process.chdir(root);
const { BrandSchema } = await import("../src/lib/brand/schema.ts");
const { BrandStore } = await import("../src/lib/store/db.ts");
const { repoDir, DATA_DIR } = await import("../src/lib/pipeline.ts");
const { within } = await import("../src/lib/paths.ts");

const host = process.argv[2];
if (!host) throw new Error("Name a domain, e.g. node scripts/flatten.ts qontext.ai");
const dir = repoDir(host);
const brand = BrandSchema.parse(JSON.parse(await readFile(within(dir, "brand.json"), "utf8")));
const first = { ...brand, version: "1.0", parentVersion: null, createdAt: new Date().toISOString(), rules: brand.rules.map((r) => ({ ...r, sinceVersion: "1.0" })) };

const store = new BrandStore(path.join(DATA_DIR, "hausstil.sqlite"));
store.flatten(host, first);
store.close();
await writeFile(within(dir, "brand.json"), JSON.stringify(first, null, 2));
await rm(within(dir, "changes.md"), { force: true });

if (process.argv.includes("--studio")) {
  const index = within(dir, "brand/mascot/candidates.json");
  if (existsSync(index)) {
    const list = JSON.parse(await readFile(index, "utf8")) as { round: number; note?: string; from?: string }[];
    await writeFile(index, JSON.stringify(list.map(({ note: _n, from: _f, ...c }) => ({ ...c, round: 1 })), null, 2));
  }
}
// The agent files (tokens, skill) follow brand.json: render them again for v1.0, without any model call.
const { writeAgentFiles } = await import("../src/lib/repo-write.ts");
await writeAgentFiles(dir, BrandSchema.parse(first));

console.log(`${host}: now v1.0 only${process.argv.includes("--studio") ? ", studio rounds cleared" : ""}. Restart the app to see it.`);
