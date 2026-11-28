// Usage: node scripts/rebrand.ts <host>
// Re-applies the current brand to every stored F13 original. No new drawings, no API calls:
// change the brand, and every picture follows.
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { BrandSchema } from "../src/lib/brand/schema.ts";
import { applyBrandToSvg } from "../src/lib/brand/apply-svg.ts";
import { checkDeterministic, stylesFromMarkup } from "../src/lib/check/deterministic.ts";

const host = process.argv[2];
if (!host) {
  console.error("Usage: node scripts/rebrand.ts <host>");
  process.exit(1);
}
const repo = path.join("data", "context", host);
const brand = BrandSchema.parse(JSON.parse(await readFile(path.join(repo, "brand.json"), "utf8")));

for (const [dir, kind] of [["brand/visuals", "chart"], ["brand/mascot", "illustration"], ["brand/mascot/options", "illustration"]] as const) {
  const rawDir = path.join(repo, dir, "raw");
  const files = (await readdir(rawDir).catch(() => [])).filter((f) => f.endsWith(".svg"));
  for (const file of files) {
    const raw = await readFile(path.join(rawDir, file), "utf8");
    const { svg } = applyBrandToSvg(raw, brand, kind);
    await writeFile(path.join(repo, dir, file), svg);
    const score = kind === "chart" ? checkDeterministic(brand, stylesFromMarkup(svg)).score : null;
    console.log(`${dir}/${file}${score === null ? "" : `: brand check ${score}/100`}`);
  }
}
