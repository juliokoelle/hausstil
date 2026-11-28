// Usage: node --env-file=.env scripts/context.ts <url> [--fresh]
// URL -> capture + Tavily (inside and outside) -> brand and company analysis in parallel
//     -> context repository in data/context/<host>/ and brand v1.0 in the local store.
import { mkdir, readFile, writeFile, access, rm } from "node:fs/promises";
import path from "node:path";
import { capture, normalizeUrl } from "../src/lib/extract/capture.ts";
import { crawlSite, searchOutside } from "../src/lib/extract/tavily.ts";
import type { Mention, Page } from "../src/lib/extract/tavily.ts";
import type { PageSignals } from "../src/lib/extract/page-signals.ts";
import { analyzeBrand } from "../src/lib/brand/analyze.ts";
import { analyzeCompany } from "../src/lib/context/analyze.ts";
import { renderRepository } from "../src/lib/context/render.ts";
import { BrandStore } from "../src/lib/store/db.ts";

const args = process.argv.slice(2);
const option = (name: string, fallback: string) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] ?? fallback;
// Quality first: Neon gave the most precise rules and the deepest company context in our comparison.
const BRAND_MODEL = option("brand-model", "gemini-4-neon");
const CONTEXT_MODEL = option("context-model", "gemini-4-neon");
const fresh = args.includes("--fresh");
const rawUrl = args.find((a) => !a.startsWith("--"));
if (!rawUrl) {
  console.error("Usage: node --env-file=.env scripts/context.ts <url> [--fresh]");
  process.exit(1);
}
const url = normalizeUrl(rawUrl);
const host = new URL(url).hostname.replace(/^www\./, "");
const cacheDir = path.join("data", "captures", host);
const exists = (p: string) => access(p).then(() => true, () => false);
const secs = (t: number) => `${((Date.now() - t) / 1000).toFixed(1)}s`;
const t0 = Date.now();

// 1. Look at the site.
let signals: PageSignals, screenshot: Buffer, fullPage: Buffer;
if (!fresh && (await exists(path.join(cacheDir, "signals.json")))) {
  signals = JSON.parse(await readFile(path.join(cacheDir, "signals.json"), "utf8")).signals;
  screenshot = await readFile(path.join(cacheDir, "viewport.png"));
  fullPage = await readFile(path.join(cacheDir, "full.png"));
  console.log("look at the site: cached");
} else {
  const t = Date.now();
  const c = await capture(url);
  ({ signals, screenshot, fullPage } = c);
  await mkdir(cacheDir, { recursive: true });
  await writeFile(path.join(cacheDir, "viewport.png"), screenshot);
  await writeFile(path.join(cacheDir, "full.png"), fullPage);
  await writeFile(path.join(cacheDir, "signals.json"), JSON.stringify({ ...c, screenshot: undefined, fullPage: undefined }, null, 2));
  console.log(`look at the site: ${secs(t)}`);
}

// 2. Read inside and outside sources.
let pages: Page[], outside: Mention[];
const sourcesCache = path.join(cacheDir, "sources.json");
if (!fresh && (await exists(sourcesCache))) {
  ({ pages, outside } = JSON.parse(await readFile(sourcesCache, "utf8")));
  console.log(`read sources: cached (${pages.length} pages, ${outside.length} outside)`);
} else {
  const t = Date.now();
  const name = signals.title.split(/\s[|·–—:-]\s|[|·–—]/)[0].trim() || host;
  [pages, outside] = await Promise.all([crawlSite(url), searchOutside(name, host)]);
  // The page as our own browser saw it, for sites the crawler reads poorly.
  if (signals.visibleText && !pages.some((p) => new URL(p.url).pathname === "/")) {
    pages.unshift({ url, text: signals.visibleText });
  }
  await writeFile(sourcesCache, JSON.stringify({ pages, outside }, null, 2));
  console.log(`read sources: ${pages.length} pages, ${outside.length} outside sources in ${secs(t)}`);
}

// 3. Understand the brand and the company in parallel.
const t3 = Date.now();
const [brandResult, companyResult] = await Promise.all([
  analyzeBrand({ url, signals, screenshot, fullPage, pages, mentions: outside }, BRAND_MODEL).then((r) => (console.log(`  brand (${BRAND_MODEL}): ${secs(t3)}`), r)),
  analyzeCompany({ url, pages, outside }, CONTEXT_MODEL).then((r) => (console.log(`  company (${CONTEXT_MODEL}): ${secs(t3)}, ${r.dropped} uncited facts removed`), r)),
]);
console.log(`understand: ${secs(t3)}`);

// 4. Store and write the repository.
const store = new BrandStore();
const brand = store.saveNewVersion(brandResult.brand);
store.close();
const files = renderRepository(brand, companyResult.context, { url, generatedAt: new Date().toISOString(), pages, outside });
const outDir = path.join("data", "context", host);
await rm(outDir, { recursive: true, force: true });
for (const [file, content] of Object.entries(files)) {
  await mkdir(path.dirname(path.join(outDir, file)), { recursive: true });
  await writeFile(path.join(outDir, file), content);
}
await writeFile(path.join(outDir, "brand.json"), JSON.stringify(brand, null, 2));
await writeFile(path.join(outDir, "company.json"), JSON.stringify(companyResult.context, null, 2));

const c = companyResult.context;
console.log(`\n${brand.identity.name} v${brand.version}: ${Object.keys(files).length} files in ${outDir}, total ${secs(t0)}`);
console.log(`what: ${c.overview.whatTheyDo.text}`);
console.log(`products ${c.products.length}, plans ${c.pricing.plans.length}, customers ${c.customers.named.length}, competitors ${c.positioning.competitors.length}, outside views ${c.positioning.outsideView.length}, people ${c.people.length}, open questions ${c.openQuestions.length}`);
