// URL -> context repository, as a stream of events the interface shows live.
import { mkdir, readFile, writeFile, access, copyFile } from "node:fs/promises";
import path from "node:path";
import { capture, normalizeUrl } from "./extract/capture.ts";
import { crawlSite, searchOutside } from "./extract/tavily.ts";
import type { Mention, Page } from "./extract/tavily.ts";
import type { PageSignals } from "./extract/page-signals.ts";
import { analyzeBrand } from "./brand/analyze.ts";
import type { Brand } from "./brand/schema.ts";
import { analyzeCompany } from "./context/analyze.ts";
import { renderRepository, renderVisualsIndex } from "./context/render.ts";
import { describeOwnMascot, planVisuals } from "./visuals/plan.ts";
import { drawOne, drawPictures } from "./visuals/render.ts";
import { BrandStore } from "./store/db.ts";
import { applyTaste, planTaste } from "./taste.ts";
import { touchpointsFor } from "./touchpoints.ts";
import { writeGuideline } from "./guideline.ts";
import { planIdeas, refineCandidate, renderIdeas } from "./mascot-studio.ts";
import type { Idea } from "./mascot-studio.ts";
import { svgToPng } from "./svg-png.ts";
import { insideIndex, readInside } from "./inside.ts";
import type { Inside } from "./inside.ts";
import { ownSources } from "./sources/step.ts";
import type { SourceUrl } from "./sources/rules.ts";
import type { StyleRef } from "./sources/read.ts";
import type { OwnFile } from "./sources/store.ts";
import type { CompanyContext } from "./context/schema.ts";
import { hostDir, within } from "./paths.ts";
import { dropPrevious, restorePrevious, setAside } from "./previous.ts";
import { writeAgentFiles } from "./repo-write.ts";
import type { Axis, TastePreview } from "./taste.ts";

export type Stage = "look" | "read" | "brand" | "company" | "sources" | "taste" | "plan" | "choose" | "draw" | "guide";

export type ChoiceOption = { id: string; name: string; concept: string; why: string; personality: string; file: string | null; preview?: TastePreview };
type StudioOption = ChoiceOption & { candidateId?: string };
export type Question = { id: string; kind: "mascot" | "taste" | "sources"; title: string; options: ChoiceOption[]; step?: { index: number; total: number } };
/** For the sources question: the pages the person named, and the files the run holds for it (never sent by the person). */
export type Answer = { optionId: string; comment?: string; urls?: SourceUrl[]; files?: OwnFile[] };

export type RunEvent =
  | { type: "stage"; stage: Stage; status: "start" | "done"; ms?: number }
  | { type: "look"; host: string; title: string; colors: string[]; fonts: string[] }
  | { type: "read"; pages: string[]; outside: { title: string; url: string }[]; inside?: string[] }
  | { type: "brand"; name: string; oneLine: string; colors: { hex: string; name: string; role: string }[]; fonts: string[]; traits: string[]; rules: number; audit: number }
  | { type: "company"; whatTheyDo: string; products: number; competitors: number; customers: number; openQuestions: number }
  | { type: "plan"; mascots: string[]; pictures: string[] }
  /** closesAt: run time (ms since the run started) when inherit decides by itself; waitMs: how long the question waits in all. */
  | { type: "question"; question: Question; closesAt?: number; waitMs?: number }
  /** answeredAt: run time (ms) of the answer as the run took it, so a page that replays the past knows when it came. */
  | { type: "answered"; questionId: string; optionId: string; comment?: string; auto: boolean; answeredAt?: number }
  | { type: "visual"; id: string; title: string; kind: string; file: string | null; checkScore: number | null; error?: string }
  /** What the person's own sources gave: what was read (by the names the models cite), what was left out and why, and which of the brand and the company were understood again. */
  | { type: "sources"; read: { name: string; as: "file" | "content" | "style"; url?: string }[]; failed: { name: string; reason: string }[]; again: { brand: boolean; company: boolean } }
  | { type: "done"; host: string; version: string; ms: number }
  | { type: "error"; message: string };

export type PipelineOptions = {
  fresh?: boolean;
  brandModel?: string;
  contextModel?: string;
  visuals?: boolean;
  /** Ask a person. Resolves with their answer; without one, the pipeline takes the first option. */
  ask?: (q: Question) => Promise<Answer | null>;
  /** The person's own files are read, or not wanted: the run lets go of them then, not only when it ends. */
  releaseSources?: () => Promise<void>;
};

export const DATA_DIR = path.join(process.cwd(), "data");
export const repoDir = (host: string) => hostDir(path.join(DATA_DIR, "context"), host);
export const hostOf = (url: string) => new URL(normalizeUrl(url)).hostname.replace(/^www\./, "");

const exists = (p: string) => access(p).then(() => true, () => false);

const brandEvent = (b: Brand): RunEvent => ({
  type: "brand",
  name: b.identity.name,
  oneLine: b.identity.oneLine,
  colors: b.tokens.colors.map((c) => ({ hex: c.hex, name: c.name, role: c.role })),
  fonts: [...new Set(b.tokens.typography.families.map((f) => f.name))],
  traits: b.voice.traits,
  rules: b.rules.length,
  audit: b.audit.length,
});
const companyEvent = (c: CompanyContext): RunEvent => ({ type: "company", whatTheyDo: c.overview.whatTheyDo.text, products: c.products.length, competitors: c.positioning.competitors.length, customers: c.customers.named.length, openQuestions: c.openQuestions.length });

export async function runPipeline(rawUrl: string, emit: (e: RunEvent) => void, opts: PipelineOptions = {}): Promise<Brand> {
  try {
    return await buildBrand(rawUrl, emit, opts);
  } catch (err) {
    // A half-built brand never replaces a finished one: the brand from before comes back.
    const host = (() => { try { return hostOf(rawUrl); } catch { return null; } })();
    if (host) await restorePrevious(host).catch((e: unknown) => console.error("restore failed:", e));
    throw err;
  }
}

async function buildBrand(rawUrl: string, emit: (e: RunEvent) => void, opts: PipelineOptions): Promise<Brand> {
  const brandModel = opts.brandModel ?? "gemini-4-neon";
  const contextModel = opts.contextModel ?? "gemini-4-neon";
  const url = normalizeUrl(rawUrl);
  const host = hostOf(url);
  const cacheDir = hostDir(path.join(DATA_DIR, "captures"), host);
  const t0 = Date.now();
  const timed = async <T>(stage: Stage, fn: () => Promise<T>): Promise<T> => {
    const t = Date.now();
    emit({ type: "stage", stage, status: "start" });
    const result = await fn();
    emit({ type: "stage", stage, status: "done", ms: Date.now() - t });
    return result;
  };

  // 1. Look at the site.
  const { signals, screenshot, fullPage } = await timed("look", async () => {
    if (!opts.fresh && (await exists(within(cacheDir, "signals.json")))) {
      return {
        signals: JSON.parse(await readFile(within(cacheDir, "signals.json"), "utf8")).signals as PageSignals,
        screenshot: await readFile(within(cacheDir, "viewport.png")),
        fullPage: await readFile(within(cacheDir, "full.png")),
      };
    }
    const c = await capture(url);
    await mkdir(cacheDir, { recursive: true });
    await writeFile(within(cacheDir, "viewport.png"), c.screenshot);
    await writeFile(within(cacheDir, "full.png"), c.fullPage);
    await writeFile(within(cacheDir, "signals.json"), JSON.stringify({ ...c, screenshot: undefined, fullPage: undefined }, null, 2));
    return c;
  });
  // Start a clean repository and show the screenshot right away. A finished brand that was here waits
  // aside until this run has written its brand.json (src/lib/previous.ts).
  const outDir = repoDir(host);
  await setAside(host);
  await mkdir(outDir, { recursive: true });
  await copyFile(within(cacheDir, "viewport.png"), within(outDir, "screenshot.png"));
  emit({
    type: "look",
    host,
    title: signals.title,
    colors: [...new Set(signals.colors.background.concat(signals.colors.text).filter((c) => c.value.length === 7).map((c) => c.value))].slice(0, 10),
    fonts: signals.fonts.family.map((f) => f.value),
  });

  // 2. Read the company's own pages and the outside view.
  const { pages, outside } = await timed("read", async () => {
    const cache = within(cacheDir, "sources.json");
    if (!opts.fresh && (await exists(cache))) return JSON.parse(await readFile(cache, "utf8")) as { pages: Page[]; outside: Mention[] };
    const name = signals.title.split(/\s[|·–—:-]\s|[|·–—]/)[0].trim() || host;
    const [pages, outside] = await Promise.all([crawlSite(url), searchOutside(name, host)]);
    if (signals.visibleText && !pages.some((p) => new URL(p.url).pathname === "/")) pages.unshift({ url, text: signals.visibleText });
    await writeFile(cache, JSON.stringify({ pages, outside }, null, 2));
    return { pages, outside };
  });
  // The company's own files, if a person put them in data/inside/<host>/. They win over the website.
  let inside: Inside | null = await readInside(host);
  if (inside) await writeFile(within(outDir, "inside.md"), insideIndex(inside));
  emit({ type: "read", pages: pages.map((p) => p.url), outside: outside.map((o) => ({ title: o.title, url: o.url })), inside: inside ? [...inside.docs.map((d) => d.name), ...inside.images.map((i) => i.name)] : undefined });

  // 3. Understand the brand and the company in parallel.
  const understandBrand = (internal: Inside | null) => analyzeBrand({ url, signals, screenshot, fullPage, pages, mentions: outside, inside: internal }, brandModel);
  const understandCompany = (internal: Inside | null) => analyzeCompany({ url, pages, outside, inside: internal }, contextModel);
  let [brandResult, companyResult] = await Promise.all([
    timed("brand", () => understandBrand(inside)).then((r) => {
      emit(brandEvent(r.brand));
      return r;
    }),
    timed("company", () => understandCompany(inside)).then((r) => {
      emit(companyEvent(r.context));
      return r;
    }),
  ]);

  // 3b. The person's own files and reference sites, for this run alone (src/lib/sources/). With them the brand and
  // the company are understood once more; skipped, nothing changes and no model is asked.
  let styles: StyleRef[] = [];
  if (opts.ask) {
    const ask = opts.ask;
    await timed("sources", async () => {
      const own = await ownSources({ ask, emit, inside, understand: { brand: understandBrand, company: understandCompany }, release: opts.releaseSources });
      if (!own) return;
      if (own.brand) {
        brandResult = own.brand;
        emit(brandEvent(brandResult.brand));
      }
      if (own.company) {
        companyResult = own.company;
        emit(companyEvent(companyResult.context));
      }
      emit(own.event);
      // The person's files come first in the index once a new understanding rests on them; their names stay, the files are gone.
      if (own.inside !== inside && own.inside) await writeFile(within(outDir, "inside.md"), insideIndex(own.inside));
      inside = own.inside;
      styles = own.styles;
    });
  }

  // 4. Write the repository. Its versions go under a slug no other host holds, so no one sees or restores another's.
  const store = new BrandStore(path.join(DATA_DIR, "hausstil.sqlite"));
  const built = brandResult.brand;
  let brand = store.saveNewVersion({ ...built, identity: { ...built.identity, slug: store.slugFor(host, built.identity.slug) } });
  const files = renderRepository(brand, companyResult.context, { url, generatedAt: new Date().toISOString(), pages, outside });
  for (const [file, content] of Object.entries(files)) {
    await mkdir(path.dirname(within(outDir, file)), { recursive: true });
    await writeFile(within(outDir, file), content);
  }
  await writeFile(within(outDir, "company.json"), JSON.stringify(companyResult.context, null, 2));

  // 4b. Teach it the taste: four A/B pairs in the brand; every choice becomes a rule
  // before anything is drawn, so the first pictures already follow it.
  if (opts.ask) {
    const tasted = await timed("taste", async () => {
      // Taste is a bonus: if the model fails, the run goes on without it.
      const pairs = await planTaste(brand, companyResult.context, styles).catch((err: unknown) => {
        console.error("taste skipped:", err instanceof Error ? err.message : err);
        return [];
      });
      const picks: { axis: Axis; optionId: string | null }[] = [];
      for (const [i, pair] of pairs.entries()) {
        const question: Question = {
          id: `taste-${pair.axis}`,
          kind: "taste",
          title: pair.ask,
          step: { index: i + 1, total: pairs.length },
          options: pair.options.map((o) => ({ id: o.id, name: o.label, concept: o.preview.headline, why: o.description, personality: "", file: null, preview: o.preview })),
        };
        emit({ type: "question", question });
        const answer = await opts.ask!(question);
        emit({ type: "answered", questionId: question.id, optionId: answer?.optionId ?? "", auto: !answer });
        picks.push({ axis: pair.axis, optionId: answer?.optionId ?? null });
      }
      return { brand: applyTaste(brand, pairs, picks, brand.version), pairs, picks };
    });
    if (tasted.brand.taste.length) {
      brand = store.saveNewVersion(tasted.brand);
      // The pairs stay in the repository, so the showroom can show what each choice looked like.
      await writeFile(within(outDir, "brand", "taste.json"), JSON.stringify({ pairs: tasted.pairs, picks: tasted.picks }, null, 2));
      const tastedFiles = renderRepository(brand, companyResult.context, { url, generatedAt: new Date().toISOString(), pages, outside });
      for (const [file, content] of Object.entries(tastedFiles)) await writeFile(within(outDir, file), content);
    }
  }

  // 4c. Touchpoints are written while the pictures draw; the showroom shows them at once.
  const touchpoints = touchpointsFor(outDir, brand, companyResult.context).catch((err: unknown) => {
    console.error("touchpoints skipped:", err instanceof Error ? err.message : err);
  });

  // 5. Make the company visible.
  if (opts.visuals !== false) {
    // Pictures and characters are planned at the same time. Characters get the real logo and the
    // website as they look, so the first three ideas already fit the brand and the person's taste.
    const own = inside?.mascot;
    const logo = brand.assets.logos[0]?.svg;
    const logoPng = logo ? await svgToPng(logo, 256).catch(() => null) : null;
    const refs = { logoPng, screenshot };
    const [{ plan }, ideas] = await Promise.all([
      timed("plan", () => planVisuals(brand, companyResult.context, contextModel)),
      own ? Promise.resolve([] as Idea[]) : planIdeas(brand, companyResult.context, [], undefined, refs).catch(() => planIdeas(brand, companyResult.context, [], undefined, refs)),
    ]);
    emit({ type: "plan", mascots: ideas.map((m) => m.name), pictures: plan.visuals.map((v) => v.title) });
    const index: Parameters<typeof renderVisualsIndex>[2] = [];
    const save = async (v: Awaited<ReturnType<typeof drawOne>>, dir: string) => {
      const file = `${dir}/${v.id}.svg`;
      if (!v.error) {
        await mkdir(within(outDir, dir, "raw"), { recursive: true });
        await writeFile(within(outDir, file), v.branded);
        await writeFile(within(outDir, dir, "raw", `${v.id}.svg`), v.raw);
      }
      return v.error ? null : file;
    };

    // Pictures of the company are drawn while a person chooses the mascot.
    emit({ type: "stage", stage: "draw", status: "start" });
    const tDraw = Date.now();
    const pictures = drawPictures(plan, brand, async (v) => {
      const file = await save(v, "brand/visuals");
      index.push({ ...v, file: (file ?? `brand/visuals/${v.id}.svg`).replace("brand/", "") });
      emit({ type: "visual", id: v.id, title: v.title, kind: v.kind, file, checkScore: v.checkScore, error: v.error });
    });

    // The company's own mascot, if its files have one, is used as it is; otherwise a person chooses from three.
    const { chosen, comment, options } = await timed("choose", async () => {
      if (own) {
        const ext = path.extname(own.file).toLowerCase();
        await mkdir(within(outDir, "brand/mascot"), { recursive: true });
        await copyFile(own.file, within(outDir, `brand/mascot/mascot${ext}`));
        const option = await describeOwnMascot(brand, { name: own.name, mimeType: own.mimeType, data: (await readFile(own.file)).toString("base64") });
        const chosen: StudioOption = { id: "own", name: option.name, concept: option.concept, why: option.why, personality: option.personality, file: `brand/mascot/mascot${ext}` };
        return { chosen, comment: undefined, options: [] as StudioOption[] };
      }
      // Three characters, each rendered as its own idea; every one stays in the mascot studio.
      const made = await renderIdeas(outDir, brand, ideas);
      const options: StudioOption[] = ideas.map((o, i) => ({
        id: ["a", "b", "c"][i] ?? `o${i}`, name: o.name, concept: o.concept, why: o.why, personality: o.personality, file: made[i]?.file ?? null, candidateId: made[i]?.id,
      }));
      const question: Question = { id: "mascot", kind: "mascot", title: `Which mascot fits ${brand.identity.name}?`, options: options.map(({ candidateId: _c, ...rest }) => rest) };
      emit({ type: "question", question });
      const answer = (await opts.ask?.(question)) ?? null;
      const pick = options.find((o) => o.id === answer?.optionId && o.file) ?? options.find((o) => o.file) ?? options[0];
      emit({ type: "answered", questionId: "mascot", optionId: pick.id, comment: answer?.comment, auto: !answer });
      return { chosen: pick, comment: answer?.comment?.trim() || undefined, options };
    });

    // The chosen character becomes the mascot; a note refines that same character once more.
    const mascotOption = chosen;
    let mascotFile = chosen.file;
    if (comment && chosen.candidateId) {
      const refined = await refineCandidate(outDir, brand, chosen.candidateId, comment).catch((err: unknown) => {
        console.error("refine skipped:", err instanceof Error ? err.message : err);
        return null;
      });
      mascotFile = refined?.file ?? chosen.file;
    }
    emit({ type: "visual", id: "mascot", title: mascotOption.name, kind: "mascot", file: mascotFile, checkScore: null });
    await pictures;
    emit({ type: "stage", stage: "draw", status: "done", ms: Date.now() - tDraw });

    brand = store.saveNewVersion({
      ...brand,
      assets: { ...brand.assets, mascot: { name: mascotOption.name, personality: mascotOption.personality, images: mascotFile ? [{ expression: "main", path: mascotFile }] : [] } },
    });
    const mascotMeta = { name: mascotOption.name, concept: mascotOption.concept, personality: mascotOption.personality, why: mascotOption.why, comment, chosen: chosen.id, options: options.map(({ candidateId: _c, ...rest }) => rest) };
    await writeFile(within(outDir, "brand", "visuals.md"), renderVisualsIndex(brand, mascotMeta, index));
    await writeFile(within(outDir, "visuals.json"), JSON.stringify({ mascot: mascotMeta, visuals: index }, null, 2));
  }
  store.close();
  await writeFile(within(outDir, "brand.json"), JSON.stringify(brand, null, 2));
  await dropPrevious(host);
  // The full guideline and the mascot concept come last: they read everything above, the chosen mascot included.
  await timed("guide", () => writeGuideline(outDir, brand, companyResult.context)).catch((err: unknown) => {
    console.error("guideline skipped:", err instanceof Error ? err.message : err);
  });
  // The skill and the token files were rendered before the mascot and the guideline existed: render them from the final brand.
  await writeAgentFiles(outDir, brand).catch((err: unknown) => {
    console.error("agent files skipped:", err instanceof Error ? err.message : err);
  });
  await touchpoints;
  emit({ type: "done", host, version: brand.version, ms: Date.now() - t0 });
  return brand;
}
