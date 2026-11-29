// Usage: node scripts/export-tokens.ts [domain ...]
// Rewrites the files agents build from (brand/tokens.css, brand/tailwind.css, brand/tokens.json, brand/logo.svg
// and skills/on-brand/SKILL.md) for every brand in data/context, or the domains named, from brand.json and the
// repository alone. No model is called, nothing is paid for, and no brand version is created.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
process.chdir(root); // DATA_DIR is resolved from the working directory when pipeline.ts loads
const { BrandSchema } = await import("../src/lib/brand/schema.ts");
const { writeAgentFiles } = await import("../src/lib/repo-write.ts");
const { DATA_DIR, repoDir } = await import("../src/lib/pipeline.ts");
const { validHost, within } = await import("../src/lib/paths.ts");

const named = process.argv.slice(2);
const hosts = named.length ? named : (await readdir(path.join(DATA_DIR, "context")).catch(() => [] as string[])).filter(validHost).sort();
let failed = 0;
for (const host of hosts) {
  try {
    const dir = repoDir(host);
    const brand = BrandSchema.parse(JSON.parse(await readFile(within(dir, "brand.json"), "utf8")));
    const files = await writeAgentFiles(dir, brand);
    console.log(`${host} v${brand.version}: ${files.join(", ")}`);
  } catch (e) {
    failed++;
    console.error(`${host}: skipped, ${(e as Error).message.split("\n")[0]}`);
  }
}
if (!hosts.length) console.log("No brands in data/context.");
if (failed) process.exitCode = 1;
