// URL -> context repository, as a stream of events the interface shows live.
import { mkdir, readFile, writeFile, access, rm, copyFile } from "node:fs/promises";
import path from "node:path";
import { capture, normalizeUrl } from "./extract/capture.ts";
import { crawlSite, searchOutside } from "./extract/tavily.ts";
import type { Mention, Page } from "./extract/tavily.ts";
import type { PageSignals } from "./extract/page-signals.ts";
import { analyzeBrand } from "./brand/analyze.ts";
import type { Brand } from "./brand/schema.ts";
import { analyzeCompany } from "./context/analyze.ts";
import { renderRepository, renderVisualsIndex } from "./context/render.ts";
import { describeOwnMascot, planVisuals, refineMascot } from "./visuals/plan.ts";
import type { MascotOption } from "./visuals/plan.ts";
import { drawOne, drawPictures } from "./visuals/render.ts";
import { BrandStore } from "./store/db.ts";
import { applyTaste, planTaste } from "./taste.ts";
import { touchpointsFor } from "./touchpoints.ts";
import { readInside } from "./inside.ts";
import type { Axis, TastePreview } from "./taste.ts";

export type Stage = "look" | "read" | "brand" | "company" | "taste" | "plan" | "choose" | "draw";

export type ChoiceOption = { id: string; name: string; concept: string; why: string; personality: string; file: string | null; preview?: TastePreview };
export type Question = { id: string; kind: "mascot" | "taste"; title: string; options: ChoiceOption[]; step?: { index: number; total: number } };
export type Answer = { optionId: string; comment?: string };

export type RunEvent =
  | { type: "stage"; stage: Stage; status: "start" | "done"; ms?: number }
  | { type: "look"; host: string; title: string; colors: string[]; fonts: string[] }
  | { type: "read"; pages: string[]; outside: { title: string; url: string }[]; inside?: string[] }
  | { type: "brand"; name: string; oneLine: string; colors: { hex: string; name: string; role: string }[]; fonts: string[]; traits: string[]; rules: number; audit: number }
  | { type: "company"; whatTheyDo: string; products: number; competitors: number; customers: number; openQuestions: number }
  | { type: "plan"; mascots: string[]; pictures: string[] }
  | { type: "question"; question: Question }
  | { type: "answered"; questionId: string; optionId: string; comment?: string; auto: boolean }
  | { type: "visual"; id: string; title: string; kind: string; file: string | null; checkScore: number | null; error?: string }
  | { type: "done"; host: string; version: string; ms: number }
  | { type: "error"; message: string };

export type PipelineOptions = {
  fresh?: boolean;
  brandModel?: string;
  contextModel?: string;
  visuals?: boolean;
  /** Ask a person. Resolves with their answer; without one, the pipeline takes the first option. */
  ask?: (q: Question) => Promise<Answer | null>;
};

export const DATA_DIR = path.join(process.cwd(), "data");
export const repoDir = (host: string) => path.join(DATA_DIR, "context", host);
export const hostOf = (url: string) => new URL(normalizeUrl(url)).hostname.replace(/^www\./, "");

const exists = (p: string) => access(p).then(() => true, () => false);

export async function runPipeline(rawUrl: string, emit: (e: RunEvent) => void, opts: PipelineOptions = {}): Promise<Brand> {
  const brandModel = opts.brandModel ?? "gemini-4-neon";
  const contextModel = opts.contextModel ?? "gemini-4-neon";
  const url = normalizeUrl(rawUrl);
  const host = hostOf(url);
  const cacheDir = path.join(DATA_DIR, "captures", host);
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
    if (!opts.fresh && (await exists(path.join(cacheDir, "signals.json")))) {
      return {
        signals: JSON.parse(await readFile(path.join(cacheDir, "signals.json"), "utf8")).signals as PageSignals,
        screenshot: await readFile(path.join(cacheDir, "viewport.png")),
        fullPage: await readFile(path.join(cacheDir, "full.png")),
      };
    }
    const c = await capture(url);
    await mkdir(cacheDir, { recursive: true });
    await writeFile(path.join(cacheDir, "viewport.png"), c.screenshot);
    await writeFile(path.join(cacheDir, "full.png"), c.fullPage);
    await writeFile(path.join(cacheDir, "signals.json"), JSON.stringify({ ...c, screenshot: undefined, fullPage: undefined }, null, 2));
    return c;
  });
  // Start a clean repository and show the screenshot right away.
  const outDir = repoDir(host);
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });
  await copyFile(path.join(cacheDir, "viewport.png"), path.join(outDir, "screenshot.png"));
  emit({
    type: "look",
    host,
    title: signals.title,
    colors: [...new Set(signals.colors.background.concat(signals.colors.text).filter((c) => c.value.length === 7).map((c) => c.value))].slice(0, 10),
    fonts: signals.fonts.family.map((f) => f.value),
  });

  // 2. Read the company's own pages and the outside view.
  const { pages, outside } = await timed("read", async () => {
    const cache = path.join(cacheDir, "sources.json");
    if (!opts.fresh && (await exists(cache))) return JSON.parse(await readFile(cache, "utf8")) as { pages: Page[]; outside: Mention[] };
    const name = signals.title.split(/\s[|·–—:-]\s|[|·–—]/)[0].trim() || host;
    const [pages, outside] = await Promise.all([crawlSite(url), searchOutside(name, host)]);
    if (signals.visibleText && !pages.some((p) => new URL(p.url).pathname === "/")) pages.unshift({ url, text: signals.visibleText });
    await writeFile(cache, JSON.stringify({ pages, outside }, null, 2));
    return { pages, outside };
  });
  // The company's own files, if a person put them in data/inside/<host>/. They win over the website.
  const inside = await readInside(host);
  if (inside) await writeFile(path.join(outDir, "inside.md"), `# Internal sources\n\nThe company's own files. Where they disagree with the website, they win.\n\n${[...inside.docs.map((d) => d.name), ...inside.images.map((i) => i.name)].map((n) => `- inside:${n}`).join("\n")}\n`);
  emit({ type: "read", pages: pages.map((p) => p.url), outside: outside.map((o) => ({ title: o.title, url: o.url })), inside: inside ? [...inside.docs.map((d) => d.name), ...inside.images.map((i) => i.name)] : undefined });

  // 3. Understand the brand and the company in parallel.
  const [brandResult, companyResult] = await Promise.all([
    timed("brand", () => analyzeBrand({ url, signals, screenshot, fullPage, pages, mentions: outside, inside }, brandModel)).then((r) => {
      const b = r.brand;
      emit({
        type: "brand",
        name: b.identity.name,
        oneLine: b.identity.oneLine,
        colors: b.tokens.colors.map((c) => ({ hex: c.hex, name: c.name, role: c.role })),
        fonts: [...new Set(b.tokens.typography.families.map((f) => f.name))],
        traits: b.voice.traits,
        rules: b.rules.length,
        audit: b.audit.length,
      });
      return r;
    }),
    timed("company", () => analyzeCompany({ url, pages, outside, inside }, contextModel)).then((r) => {
      const c = r.context;
      emit({ type: "company", whatTheyDo: c.overview.whatTheyDo.text, products: c.products.length, competitors: c.positioning.competitors.length, customers: c.customers.named.length, openQuestions: c.openQuestions.length });
      return r;
    }),
  ]);

  // 4. Write the repository.
  const store = new BrandStore(path.join(DATA_DIR, "hausstil.sqlite"));
  let brand = store.saveNewVersion(brandResult.brand);
  const files = renderRepository(brand, companyResult.context, { url, generatedAt: new Date().toISOString(), pages, outside });
  for (const [file, content] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(outDir, file)), { recursive: true });
    await writeFile(path.join(outDir, file), content);
  }
  await writeFile(path.join(outDir, "company.json"), JSON.stringify(companyResult.context, null, 2));

  // 4b. Teach it the taste: four A/B pairs in the brand; every choice becomes a rule
  // before anything is drawn, so the first pictures already follow it.
  if (opts.ask) {
    const tasted = await timed("taste", async () => {
      // Taste is a bonus: if the model fails, the run goes on without it.
      const pairs = await planTaste(brand, companyResult.context).catch((err: unknown) => {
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
      await writeFile(path.join(outDir, "brand", "taste.json"), JSON.stringify({ pairs: tasted.pairs, picks: tasted.picks }, null, 2));
      const tastedFiles = renderRepository(brand, companyResult.context, { url, generatedAt: new Date().toISOString(), pages, outside });
      for (const [file, content] of Object.entries(tastedFiles)) await writeFile(path.join(outDir, file), content);
    }
  }

  // 4c. Touchpoints are written while the pictures draw; the showroom shows them at once.
  const touchpoints = touchpointsFor(outDir, brand, companyResult.context).catch((err: unknown) => {
    console.error("touchpoints skipped:", err instanceof Error ? err.message : err);
  });

  // 5. Make the company visible.
  if (opts.visuals !== false) {
    const { plan } = await timed("plan", () => planVisuals(brand, companyResult.context, contextModel));
    emit({ type: "plan", mascots: inside?.mascot ? [] : plan.mascotOptions.map((m) => m.name), pictures: plan.visuals.map((v) => v.title) });
    const index: Parameters<typeof renderVisualsIndex>[2] = [];
    const save = async (v: Awaited<ReturnType<typeof drawOne>>, dir: string) => {
      const file = `${dir}/${v.id}.svg`;
      if (!v.error) {
        await mkdir(path.join(outDir, dir, "raw"), { recursive: true });
        await writeFile(path.join(outDir, file), v.branded);
        await writeFile(path.join(outDir, dir, "raw", `${v.id}.svg`), v.raw);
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

    // The company's own mascot, if its files have one: used as it is, nobody has to choose.
    const own = inside?.mascot;
    // Three mascot directions, drawn as previews, for a person to choose from.
    const { chosen, comment, options } = await timed("choose", async () => {
      if (own) {
        const ext = path.extname(own.file).toLowerCase();
        await mkdir(path.join(outDir, "brand/mascot"), { recursive: true });
        await copyFile(own.file, path.join(outDir, `brand/mascot/mascot${ext}`));
        const option = await describeOwnMascot(brand, { name: own.name, mimeType: own.mimeType, data: (await readFile(own.file)).toString("base64") });
        const chosen = { id: "own", name: option.name, concept: option.concept, why: option.why, personality: option.personality, file: `brand/mascot/mascot${ext}`, option };
        return { chosen, comment: undefined, options: [] as (ChoiceOption & { option: MascotOption })[] };
      }
      const previews = await Promise.all(
        plan.mascotOptions.map(async (o) => ({ option: o, drawn: await drawOne({ id: `option-${o.id}`, title: o.name, kind: "mascot", request: o.request, basedOn: o.why }, brand) })),
      );
      const options: (ChoiceOption & { option: MascotOption })[] = [];
      for (const p of previews) options.push({ id: p.option.id, name: p.option.name, concept: p.option.concept, why: p.option.why, personality: p.option.personality, file: await save(p.drawn, "brand/mascot/options"), option: p.option });
      const question: Question = { id: "mascot", kind: "mascot", title: `Which mascot fits ${brand.identity.name}?`, options: options.map(({ option: _o, ...rest }) => rest) };
      emit({ type: "question", question });
      const answer = (await opts.ask?.(question)) ?? null;
      const pick = options.find((o) => o.id === answer?.optionId && o.file) ?? options.find((o) => o.file) ?? options[0];
      emit({ type: "answered", questionId: "mascot", optionId: pick.id, comment: answer?.comment, auto: !answer });
      return { chosen: pick, comment: answer?.comment?.trim() || undefined, options };
    });

    // The chosen preview becomes the mascot; a comment means one more drawing that follows it.
    let mascotOption = chosen.option;
    let mascotFile = chosen.file;
    if (comment) {
      mascotOption = await refineMascot(chosen.option, comment);
      const redrawn = await drawOne({ id: "mascot", title: mascotOption.name, kind: "mascot", request: mascotOption.request, basedOn: mascotOption.why }, brand);
      mascotFile = (await save(redrawn, "brand/mascot")) ?? chosen.file;
    } else if (chosen.file && !own) {
      await mkdir(path.join(outDir, "brand/mascot/raw"), { recursive: true });
      await copyFile(path.join(outDir, chosen.file), path.join(outDir, "brand/mascot/mascot.svg"));
      await copyFile(path.join(outDir, chosen.file.replace(/\/([^/]+)$/, "/raw/$1")), path.join(outDir, "brand/mascot/raw/mascot.svg"));
      mascotFile = "brand/mascot/mascot.svg";
    }
    emit({ type: "visual", id: "mascot", title: mascotOption.name, kind: "mascot", file: mascotFile, checkScore: null });
    await pictures;
    emit({ type: "stage", stage: "draw", status: "done", ms: Date.now() - tDraw });

    brand = store.saveNewVersion({
      ...brand,
      assets: { ...brand.assets, mascot: { name: mascotOption.name, personality: mascotOption.personality, images: mascotFile ? [{ expression: "main", path: mascotFile }] : [] } },
    });
    const mascotMeta = { name: mascotOption.name, concept: mascotOption.concept, personality: mascotOption.personality, why: mascotOption.why, comment, chosen: chosen.id, options: options.map(({ option: _o, ...rest }) => rest) };
    await writeFile(path.join(outDir, "brand", "visuals.md"), renderVisualsIndex(brand, mascotMeta, index));
    await writeFile(path.join(outDir, "visuals.json"), JSON.stringify({ mascot: mascotMeta, visuals: index }, null, 2));
  }
  store.close();
  await writeFile(path.join(outDir, "brand.json"), JSON.stringify(brand, null, 2));
  await touchpoints;
  emit({ type: "done", host, version: brand.version, ms: Date.now() - t0 });
  return brand;
}
