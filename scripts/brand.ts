// Usage: node --env-file=.env scripts/brand.ts <url> [model] [--fresh]
// URL -> capture + Tavily -> Gemini -> data/brands/<host>/<model>.json
// Capture and crawl are cached per host in data/captures/<host>/ unless --fresh.
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { capture, normalizeUrl } from "../src/lib/extract/capture.ts";
import { crawlSite, searchMentions } from "../src/lib/extract/tavily.ts";
import { analyzeBrand, DEFAULT_BRAND_MODEL } from "../src/lib/brand/analyze.ts";
import type { PageSignals } from "../src/lib/extract/page-signals.ts";
import type { Mention, Page } from "../src/lib/extract/tavily.ts";

const args = process.argv.slice(2);
const fresh = args.includes("--fresh");
const [rawUrl, model = DEFAULT_BRAND_MODEL] = args.filter((a) => !a.startsWith("--"));
if (!rawUrl) {
  console.error("Usage: node --env-file=.env scripts/brand.ts <url> [model] [--fresh]");
  process.exit(1);
}
const url = normalizeUrl(rawUrl);
const host = new URL(url).hostname.replace(/^www\./, "");
const cacheDir = path.join("data", "captures", host);
const exists = (p: string) => access(p).then(() => true, () => false);

const t0 = Date.now();
let signals: PageSignals, screenshot: Buffer, fullPage: Buffer;
if (!fresh && (await exists(path.join(cacheDir, "signals.json")))) {
  signals = JSON.parse(await readFile(path.join(cacheDir, "signals.json"), "utf8")).signals;
  screenshot = await readFile(path.join(cacheDir, "viewport.png"));
  fullPage = await readFile(path.join(cacheDir, "full.png"));
  console.log("capture: cached");
} else {
  const c = await capture(url);
  ({ signals, screenshot, fullPage } = c);
  await mkdir(cacheDir, { recursive: true });
  await writeFile(path.join(cacheDir, "viewport.png"), screenshot);
  await writeFile(path.join(cacheDir, "full.png"), fullPage);
  await writeFile(path.join(cacheDir, "signals.json"), JSON.stringify({ ...c, screenshot: undefined, fullPage: undefined }, null, 2));
  console.log(`capture: ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

const t1 = Date.now();
let pages: Page[], mentions: Mention[];
const webCache = path.join(cacheDir, "web.json");
if (!fresh && (await exists(webCache))) {
  ({ pages, mentions } = JSON.parse(await readFile(webCache, "utf8")));
  console.log("tavily: cached");
} else {
  const name = signals.title.split(/[|·–—:-]/)[0].trim() || host;
  [pages, mentions] = await Promise.all([crawlSite(url), searchMentions(name, host)]);
  await writeFile(webCache, JSON.stringify({ pages, mentions }, null, 2));
  console.log(`tavily: ${pages.length} pages, ${mentions.length} mentions in ${((Date.now() - t1) / 1000).toFixed(1)}s`);
}

const t2 = Date.now();
const { brand, calls } = await analyzeBrand({ url, signals, screenshot, fullPage, pages, mentions }, model);
const outDir = path.join("data", "brands", host);
await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, `${model}.json`), JSON.stringify(brand, null, 2));

const tokens = calls.reduce((s, c) => ({ in: s.in + c.tokens.input, out: s.out + c.tokens.output, think: s.think + c.tokens.thinking }), { in: 0, out: 0, think: 0 });
console.log(`gemini ${model}: ${((Date.now() - t2) / 1000).toFixed(1)}s, ${calls.length} call(s), tokens in ${tokens.in} / out ${tokens.out} / thinking ${tokens.think}`);
console.log(`\n${brand.identity.name}: ${brand.identity.oneLine}`);
console.log(`colors: ${brand.tokens.colors.map((c) => `${c.name} ${c.hex} (${c.role})`).join(", ")}`);
console.log(`fonts: ${brand.tokens.typography.families.map((f) => `${f.name} (${f.role})`).join(", ")}`);
console.log(`motion: ${brand.tokens.motion.principle}`);
console.log(`voice: ${brand.voice.traits.join(", ")}`);
console.log(`rules: ${brand.rules.length}, audit: ${brand.audit.map((a) => `[${a.kind}] ${a.finding}`).join(" | ")}`);
console.log(`saved ${path.join(outDir, `${model}.json`)}`);
