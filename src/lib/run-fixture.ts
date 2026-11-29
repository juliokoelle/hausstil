// A build replayed from a brand that already exists in data/context, for /run/preview: the events the
// pipeline sends, in its order and roughly its timing, built from the files that build left behind.
// Nothing here calls a model or the network.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { BrandSchema } from "./brand/schema.ts";
import type { Brand } from "./brand/schema.ts";
import { CompanyContextSchema } from "./context/schema.ts";
import type { CompanyContext } from "./context/schema.ts";
import type { Question, RunEvent, Stage } from "./pipeline.ts";
import { SOURCES_QUESTION } from "./sources/rules.ts";
import type { VisualsIndex } from "./repo.ts";
import { AXES, previewFor } from "./taste.ts";
import type { Axis, TasteCopy, TastePair } from "./taste.ts";
import { hostDir, validHost, within } from "./paths.ts";

/** One step of a replay. `wait` is run time in ms before it happens. */
export type Beat =
  | { kind: "event"; wait: number; event: RunEvent }
  /** Ask, wait for the answer (or the default), then say what was answered. */
  | { kind: "ask"; wait: number; question: Question }
  /** The chosen mascot as the pipeline sends it once the choice is made. */
  | { kind: "mascot"; wait: number }
  /** If the person added own sources: reading them, then the brand and the company once more. */
  | { kind: "sources"; wait: number; brand: RunEvent; company: RunEvent }
  /** Beats that run alongside the rest, like the pictures that draw while the person chooses. */
  | { kind: "fork"; wait: number; beats: Beat[] }
  /** Wait for every fork. */
  | { kind: "join"; wait: number };

export type ReplayScript = { host: string; beats: Beat[] };

type Copy = { headline?: string; sub?: string; body?: string; cta?: string };
export type FixtureInput = {
  host: string;
  brand: Brand;
  company: CompanyContext;
  signals?: { title: string; colors: { background: { value: string }[]; text: { value: string }[] }; fonts: { family: { value: string }[] } } | null;
  sources?: { pages: { url: string }[]; outside: { title: string; url: string }[] } | null;
  inside?: string[] | null;
  visuals?: VisualsIndex | null;
  taste?: TastePair[] | null;
  touch?: { hero?: Copy; email?: Copy; social?: Copy } | null;
};

const ev = (wait: number, event: RunEvent): Beat => ({ kind: "event", wait, event });
const start = (wait: number, stage: Stage): Beat => ev(wait, { type: "stage", stage, status: "start" });
// A replay measures each step's ms itself, from its own clock.
const end = (wait: number, stage: Stage): Beat => ev(wait, { type: "stage", stage, status: "done" });

const DESCRIBE: Record<Axis, [string, string]> = {
  tone: ["Plain and unhurried, no hype.", "Direct and energetic, built around action."],
  density: ["One message with room around it.", "Three concrete facts at a glance."],
  shape: ["Generously rounded corners.", "Sharp, exact corners."],
  color: ["Mostly neutral, the brand color only on the button.", "The brand color fills the whole card."],
};

/** Taste pairs from the brand's own copy when the build left none (only newer builds keep taste.json). */
function tastePairs(input: FixtureInput): TastePair[] {
  const { brand, company, touch } = input;
  const hero: TasteCopy = { headline: touch?.hero?.headline ?? brand.identity.name, sub: touch?.hero?.sub ?? brand.identity.oneLine, cta: touch?.hero?.cta ?? "Learn more", bullets: [] };
  const other = touch?.email ?? touch?.social;
  const bold: TasteCopy = { ...hero, headline: other?.headline ?? hero.headline, sub: other?.sub ?? other?.body ?? hero.sub, cta: other?.cta ?? hero.cta };
  const dense: TasteCopy = { ...hero, bullets: company.products.map((p) => p.name).slice(0, 3) };
  const copy: Record<Axis, [TasteCopy, TasteCopy]> = { tone: [hero, bold], density: [hero, dense], shape: [hero, hero], color: [hero, hero] };
  return AXES.map((ax) => ({
    axis: ax.axis,
    ask: ax.ask,
    options: (["a", "b"] as const).map((id, i) => ({
      id,
      label: i === 0 ? ax.a : ax.b,
      description: DESCRIBE[ax.axis][i],
      rule: "",
      preview: previewFor(brand, ax.axis, id, copy[ax.axis][i]),
    })) as TastePair["options"],
  }));
}

export function fixtureScript(input: FixtureInput): ReplayScript {
  const { host, brand, company, signals, sources, inside, visuals } = input;
  const look: RunEvent = signals
    ? {
        type: "look",
        host,
        title: signals.title,
        colors: [...new Set(signals.colors.background.concat(signals.colors.text).filter((c) => c.value.length === 7).map((c) => c.value))].slice(0, 10),
        fonts: signals.fonts.family.map((f) => f.value),
      }
    : { type: "look", host, title: brand.identity.name, colors: brand.tokens.colors.map((c) => c.hex).slice(0, 10), fonts: [...new Set(brand.tokens.typography.families.map((f) => f.name))] };
  const read: RunEvent = {
    type: "read",
    pages: sources?.pages.map((p) => p.url) ?? [`https://${host}/`],
    outside: sources?.outside.map((o) => ({ title: o.title, url: o.url })) ?? [],
    inside: inside?.length ? inside : undefined,
  };
  const brandEvent: RunEvent = {
    type: "brand",
    name: brand.identity.name,
    oneLine: brand.identity.oneLine,
    colors: brand.tokens.colors.map((c) => ({ hex: c.hex, name: c.name, role: c.role })),
    fonts: [...new Set(brand.tokens.typography.families.map((f) => f.name))],
    traits: brand.voice.traits,
    // Rules from taste choices come later in a real build.
    rules: brand.rules.filter((r) => r.source !== "chosen").length,
    audit: brand.audit.length,
  };
  const companyEvent: RunEvent = {
    type: "company",
    whatTheyDo: company.overview.whatTheyDo.text,
    products: company.products.length,
    competitors: company.positioning.competitors.length,
    customers: company.customers.named.length,
    openQuestions: company.openQuestions.length,
  };

  const pairs = input.taste?.length ? input.taste : tastePairs(input);
  // The pipeline sends the next pair right after an answer, so the page has to show the choice itself.
  const tasteAsks = pairs.map((pair, i): Beat => ({
    kind: "ask",
    wait: i === 0 ? 17_000 : 50,
    question: {
      id: `taste-${pair.axis}`,
      kind: "taste",
      title: pair.ask,
      step: { index: i + 1, total: pairs.length },
      options: pair.options.map((o) => ({ id: o.id, name: o.label, concept: o.preview.headline, why: o.description, personality: "", file: null, preview: o.preview })),
    },
  }));

  const options = (visuals?.mascot.options ?? []).filter((o) => o.file).slice(0, 3);
  const pictures = visuals?.visuals ?? [];
  const own = brand.assets.mascot?.images[0]?.path ?? null;
  // A company with its own mascot is not asked: the pipeline uses that mascot as it is.
  const choose: Beat[] = options.length
    ? [
        { kind: "ask", wait: 62_000, question: { id: "mascot", kind: "mascot", title: `Which mascot fits ${brand.identity.name}?`, options: options.map((o) => ({ id: o.id, name: o.name, concept: o.concept, why: o.why, personality: "", file: o.file })) } },
        end(300, "choose"),
        { kind: "mascot", wait: 3_500 },
      ]
    : [end(18_000, "choose"), ev(3_500, { type: "visual", id: "mascot", title: brand.assets.mascot?.name ?? brand.identity.name, kind: "mascot", file: own, checkScore: null })];
  const gaps = [9_000, 7_000, 8_500, 11_000, 6_500];

  return {
    host,
    beats: [
      start(300, "look"), end(15_500, "look"), ev(500, look),
      start(200, "read"), end(27_000, "read"), ev(400, read),
      start(300, "brand"), start(10, "company"),
      end(86_000, "company"), ev(150, companyEvent),
      end(13_000, "brand"), ev(150, brandEvent),
      start(300, "sources"), { kind: "ask", wait: 200, question: SOURCES_QUESTION }, { kind: "sources", wait: 0, brand: brandEvent, company: companyEvent }, end(150, "sources"),
      start(400, "taste"), ...tasteAsks, end(900, "taste"),
      start(300, "plan"), end(25_000, "plan"),
      ev(8_000, { type: "plan", mascots: options.map((o) => o.name), pictures: pictures.map((v) => v.title) }),
      start(300, "draw"),
      {
        kind: "fork",
        wait: 0,
        beats: pictures.map((v, i) => ev(gaps[i % gaps.length], { type: "visual", id: v.id, title: v.title, kind: v.kind, file: v.error ? null : `brand/${v.file}`, checkScore: v.checkScore, error: v.error })),
      },
      start(100, "choose"), ...choose,
      { kind: "join", wait: 0 },
      end(1_200, "draw"),
      start(300, "guide"), end(97_000, "guide"),
      ev(1_000, { type: "done", host, version: brand.version, ms: 0 }),
    ],
  };
}

const DATA = path.join(process.cwd(), "data");
const readJson = (file: string): Promise<unknown> => readFile(file, "utf8").then((t) => JSON.parse(t) as unknown, () => null);

/** The replay for one brand in data/context, or null when it has no complete repository. */
export async function loadFixture(host: string): Promise<ReplayScript | null> {
  if (!validHost(host)) return null;
  const repo = hostDir(path.join(DATA, "context"), host);
  const brand = BrandSchema.safeParse(await readJson(within(repo, "brand.json")));
  const company = CompanyContextSchema.safeParse(await readJson(within(repo, "company.json")));
  if (!brand.success || !company.success) return null;
  const capture = hostDir(path.join(DATA, "captures"), host);
  const signals = ((await readJson(within(capture, "signals.json"))) as { signals?: FixtureInput["signals"] } | null)?.signals ?? null;
  const sources = (await readJson(within(capture, "sources.json"))) as FixtureInput["sources"];
  const inside = await readdir(hostDir(path.join(DATA, "inside"), host)).catch(() => null);
  const visuals = (await readJson(within(repo, "visuals.json"))) as VisualsIndex | null;
  const taste = ((await readJson(within(repo, "brand", "taste.json"))) as { pairs?: TastePair[] } | null)?.pairs ?? null;
  const touch = (await readJson(within(repo, "brand", "touchpoints.json"))) as FixtureInput["touch"];
  return fixtureScript({ host, brand: brand.data, company: company.data, signals, sources, inside, visuals, taste, touch });
}

/** Every brand in data/context that has a brand.json. */
export async function fixtureHosts(): Promise<string[]> {
  const root = path.join(DATA, "context");
  const hosts = (await readdir(root).catch(() => [] as string[])).filter(validHost);
  const ok = await Promise.all(hosts.map((h) => readFile(within(root, h, "brand.json")).then(() => true, () => false)));
  return hosts.filter((_, i) => ok[i]).sort();
}
