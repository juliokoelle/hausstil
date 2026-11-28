// Usage: node scripts/site-sync.ts [path to the one-pager, default ../hausstil-site]
// Copies the one-pager into public/, where the app serves it at "/" (see next.config.ts).
import { cp, mkdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const site = path.resolve(process.argv[2] ?? path.join(root, "..", "hausstil-site"));
const pub = path.join(root, "public");
if (!existsSync(path.join(site, "index.html"))) throw new Error(`No one-pager at ${site}`);
await mkdir(pub, { recursive: true });
// Variant A (index) and, while Julio compares, variant B (next).
for (const f of ["index.html", "styles.css", "main.js", "next.html", "next.css", "main-b.js"]) {
  if (existsSync(path.join(site, f))) await cp(path.join(site, f), path.join(pub, f));
}
for (const dir of ["assets", "brand"]) {
  await rm(path.join(pub, dir), { recursive: true, force: true });
  await cp(path.join(site, dir), path.join(pub, dir), { recursive: true, filter: (src) => !/\.(py|md)$/.test(src) });
}
console.log(`public/ updated from ${site}`);
