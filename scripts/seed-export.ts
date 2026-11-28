// Usage: node scripts/seed-export.ts
// Copies the demo brands (their folders in data/context and their versions in the store) into seed/, so a
// fresh server starts with them. Private brands (those with data/owners/<host>.json), unfinished builds and
// comments stay on this machine, and so do data/owners, data/limits.json and the inside sources (data/inside).
import { cp, readdir, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { BrandSchema } from "../src/lib/brand/schema.ts";
import { BrandStore } from "../src/lib/store/db.ts";
import { isOwnerOnly } from "../src/lib/repo.ts";
import { validHost } from "../src/lib/paths.ts";

const root = path.join(import.meta.dirname, "..");
const data = path.join(root, "data");
const seed = path.join(root, "seed");
if (!existsSync(path.join(data, "hausstil.sqlite"))) throw new Error("data/ has no version store to export.");

const hosts = (await readdir(path.join(data, "context"))).filter(validHost);
const isDemo = (host: string) => !existsSync(path.join(data, "owners", `${host}.json`)) && existsSync(path.join(data, "context", host, "brand.json"));
const demo = hosts.filter(isDemo);

await rm(seed, { recursive: true, force: true });
// A new store with only the demo brands' versions: a copy of the file would carry every private brand too.
const from = new BrandStore(path.join(data, "hausstil.sqlite"));
const to = new BrandStore(path.join(seed, "hausstil.sqlite"));
for (const host of demo) {
  const dir = path.join(data, "context", host);
  await cp(dir, path.join(seed, "context", host), { recursive: true, filter: (src) => !isOwnerOnly(path.relative(dir, src)) });
  const { slug } = BrandSchema.parse(JSON.parse(await readFile(path.join(dir, "brand.json"), "utf8"))).identity;
  for (const v of from.versions(slug, host)) to.insert(from.get(slug, v.version)!);
}
from.close();
to.close();
const left = hosts.filter((h) => !isDemo(h));
console.log(`seed/ updated from data/: ${demo.join(", ") || "no brands"}${left.length ? `. Left out (private or unfinished): ${left.join(", ")}` : ""}`);
