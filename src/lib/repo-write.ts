// Write a changed brand back into its repository: new version in the store, Markdown files, the token
// files for code with the skill, every picture re-branded from its F13 original, and an entry in changes.md.
import { appendFile, mkdir, readdir, readFile, rm, writeFile, access } from "node:fs/promises";
import path from "node:path";
import type { Brand } from "./brand/schema.ts";
import { applyBrandToSvg } from "./brand/apply-svg.ts";
import { CompanyContextSchema } from "./context/schema.ts";
import { renderAgentFiles, renderRepository } from "./context/render.ts";
import type { RepoAssets } from "./context/render.ts";
import type { Mention, Page } from "./extract/tavily.ts";
import type { GuidelineFile } from "./guideline.ts";
import { DATA_DIR, repoDir } from "./pipeline.ts";
import { hostDir, within } from "./paths.ts";
import type { VisualsIndex } from "./repo.ts";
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
  await writeRepoFiles(dir, renderRepository(brand, company, { url: brand.identity.sourceUrl, generatedAt: new Date().toISOString(), ...sources }, await readRepoAssets(dir, brand)));

  // Every picture follows the brand.
  await rebrandPictures(dir, brand);

  await writeFile(within(dir, "brand.json"), JSON.stringify(brand, null, 2));
  const log = within(dir, "changes.md");
  const exists = await access(log).then(() => true, () => false);
  if (!exists) await writeFile(log, `# Changes\n\nEvery correction becomes a rule and a new version.\n`);
  await appendFile(log, `\n## v${brand.version} · ${new Date().toLocaleString("sv-SE", { timeZone: "Europe/Berlin" }).slice(0, 16)}\n\n- Correction: "${note.instruction}"\n- ${note.summary}\n`);
  return brand;
}

/** The token files, the logo and the skill, rebuilt from brand.json and what the repository holds: no model is called. */
export async function writeAgentFiles(dir: string, brand: Brand): Promise<string[]> {
  const files = renderAgentFiles(brand, await readRepoAssets(dir, brand));
  await writeRepoFiles(dir, files);
  return Object.keys(files);
}

async function writeRepoFiles(dir: string, files: Record<string, string>): Promise<void> {
  for (const [file, content] of Object.entries(files)) {
    await mkdir(path.dirname(within(dir, file)), { recursive: true });
    await writeFile(within(dir, file), content);
  }
  // A logo the brand no longer has must not stay behind for agents to find.
  if (!("brand/logo.svg" in files)) await rm(within(dir, "brand/logo.svg"), { force: true });
}

/** What the skill needs beyond brand.json: the mascot concept with its drawn states, and the pictures. */
export async function readRepoAssets(dir: string, brand: Brand): Promise<RepoAssets> {
  const guide = await readFile(within(dir, "brand/guideline.json"), "utf8").then((t) => JSON.parse(t) as GuidelineFile, () => null);
  const visuals = await readFile(within(dir, "visuals.json"), "utf8").then((t) => JSON.parse(t) as VisualsIndex, () => null);
  const fits = guide?.concept ? conceptFits(brand, guide.version) : null;
  return {
    mascot: guide?.concept && fits ? { states: guide.concept.states, drawn: guide.states ?? [] } : null,
    staleConcept: fits === false,
    pictures: visuals?.visuals.filter((v) => !v.error && v.kind !== "mascot").map((v) => ({ title: v.title, file: v.file.startsWith("brand/") ? v.file : `brand/${v.file}` })),
  };
}

// The concept is rewritten after the brand, so it can still describe the mascot before the last switch;
// its states would then show agents another character. It counts only while the mascot is the one it was written for.
function conceptFits(brand: Brand, writtenFor: string): boolean {
  if (writtenFor === brand.version) return true;
  const store = new BrandStore(path.join(DATA_DIR, "hausstil.sqlite"));
  try {
    // scripts/flatten.ts folds the history into v1.0, which then holds the mascot the concept was written for.
    const old = store.get(brand.identity.slug, writtenFor) ?? store.get(brand.identity.slug, "1.0");
    return !old || old.assets.mascot?.images[0]?.path === brand.assets.mascot?.images[0]?.path;
  } catch {
    return false;
  } finally {
    store.close();
  }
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
