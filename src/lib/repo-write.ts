// Write a changed brand back into its repository: new version in the store, Markdown files,
// every picture re-branded from its F13 original, and an entry in changes.md.
import { appendFile, readdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";
import type { Brand } from "./brand/schema.ts";
import { applyBrandToSvg } from "./brand/apply-svg.ts";
import { CompanyContextSchema } from "./context/schema.ts";
import { renderRepository } from "./context/render.ts";
import type { Mention, Page } from "./extract/tavily.ts";
import { DATA_DIR, repoDir } from "./pipeline.ts";
import { hostDir, within } from "./paths.ts";
import { BrandStore } from "./store/db.ts";

export async function saveBrandChange(host: string, changed: Brand, note: { instruction: string; summary: string }): Promise<Brand> {
  const dir = repoDir(host);
  const store = new BrandStore(path.join(DATA_DIR, "hausstil.sqlite"));
  const brand = store.saveNewVersion(changed);
  store.close();

  // Markdown repository, with the same sources as before.
  const company = CompanyContextSchema.parse(JSON.parse(await readFile(within(dir, "company.json"), "utf8")));
  const sources = await readFile(within(hostDir(path.join(DATA_DIR, "captures"), host), "sources.json"), "utf8")
    .then((t) => JSON.parse(t) as { pages: Page[]; outside: Mention[] })
    .catch(() => ({ pages: [] as Page[], outside: [] as Mention[] }));
  const files = renderRepository(brand, company, { url: brand.identity.sourceUrl, generatedAt: new Date().toISOString(), ...sources });
  for (const [file, content] of Object.entries(files)) await writeFile(within(dir, file), content);

  // Every picture follows the brand.
  await rebrandPictures(dir, brand);

  await writeFile(within(dir, "brand.json"), JSON.stringify(brand, null, 2));
  const log = within(dir, "changes.md");
  const exists = await access(log).then(() => true, () => false);
  if (!exists) await writeFile(log, `# Changes\n\nEvery correction becomes a rule and a new version.\n`);
  await appendFile(log, `\n## v${brand.version} · ${new Date().toLocaleString("sv-SE", { timeZone: "Europe/Berlin" }).slice(0, 16)}\n\n- Correction: "${note.instruction}"\n- ${note.summary}\n`);
  return brand;
}

export async function rebrandPictures(dir: string, brand: Brand): Promise<number> {
  let count = 0;
  for (const [sub, kind] of [["brand/visuals", "chart"], ["brand/mascot", "illustration"], ["brand/mascot/options", "illustration"]] as const) {
    const raw = within(dir, sub, "raw");
    const files = (await readdir(raw).catch(() => [] as string[])).filter((f) => f.endsWith(".svg"));
    for (const f of files) {
      const { svg } = applyBrandToSvg(await readFile(within(raw, f), "utf8"), brand, kind);
      await writeFile(within(dir, sub, f), svg);
      count++;
    }
  }
  return count;
}
