// The brand guideline and the mascot concept, at the depth of an agency guideline: a brand core with values
// and register, one job per color, type levels, form and motion, voice with examples, what the brand is not;
// and a mascot concept with derivation, forms, states (rendered), rules and motion.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { z } from "zod";
import type { Brand } from "./brand/schema.ts";
import { BrandSchema } from "./brand/schema.ts";
import type { CompanyContext } from "./context/schema.ts";
import { generate, imagePart, parseJson } from "./gemini.ts";
import type { Part } from "./gemini.ts";
import { within } from "./paths.ts";
import { flattenOnto, svgToPng } from "./svg-png.ts";
import { refineCharacter } from "./visuals/character.ts";

const t = (max = 600) => z.string().min(1).transform((s) => s.slice(0, max));
const hex = z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
/** A color for one kind of ground, or nothing: anything that is not a hex color counts as nothing. */
const maybeHex = z.preprocess((v) => (typeof v === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v) ? v : null), z.string().nullable());

/** Models sometimes answer {"A": 50} where a list was asked, or "Name: text" where an object was asked. */
const listOf = <T extends z.ZodTypeAny>(item: T, fromEntry: (k: string, v: unknown) => unknown) =>
  z.preprocess((v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.entries(v).map(([k, x]) => fromEntry(k, x)) : v), z.array(item));
const fromText = (keys: [string, string], extra: Record<string, unknown> = {}) => (v: unknown) => {
  if (typeof v !== "string") return v;
  const at = v.search(/[:—–]/);
  return at > 0 ? { [keys[0]]: v.slice(0, at).trim(), [keys[1]]: v.slice(at + 1).trim(), ...extra } : { [keys[0]]: v.slice(0, 40), [keys[1]]: v, ...extra };
};
const obj = <T extends z.ZodTypeAny>(keys: [string, string], schema: T, extra: Record<string, unknown> = {}) => z.preprocess(fromText(keys, extra), schema);

/** "Alabaster Canvas 55%", "55% Alabaster Canvas" or "Ink: 45" as a ratio entry. */
function ratioFromText(v: unknown): unknown {
  if (typeof v !== "string") return v;
  const pct = v.match(/(\d+(?:\.\d+)?)\s*%/) ?? v.match(/(\d+(?:\.\d+)?)(?!.*\d)/);
  if (!pct) return v;
  const label = v.replace(pct[0], "").replace(/^[\s:=–—,-]+|[\s:=–—,(-]+$/g, "").trim();
  return { label: label || v, percent: Number(pct[1]) };
}

export const GuidelineSchema = z.object({
  core: z.object({
    claim: t(200),
    claimIsTheirs: z.boolean(),
    idea: t(300),
    values: z.array(obj(["name", "meaning"], z.object({ name: t(40), meaning: t(300), showsAs: z.string().default("") }))).min(3).max(4),
    metaphors: z.array(t(200)).max(4),
    register: z.preprocess((v) => (typeof v === "string" ? { between: [], explanation: v } : v), z.object({ between: z.array(t(60)).max(2), explanation: t(400) })),
    verdict: t(600),
  }),
  color: z.object({
    roles: z.array(z.object({ hex, name: t(40), job: t(240), onLight: maybeHex, onDark: maybeHex, never: z.array(t(160)).max(3) })).min(1),
    ratio: listOf(z.preprocess(ratioFromText, z.object({ label: t(90), percent: z.coerce.number().min(0).max(100) })), (k, v) => ({ label: k, percent: v })).pipe(z.array(z.any()).min(2).max(8)).catch([]),
    gradients: z.array(obj(["name", "use"], z.object({ name: t(60), use: t(240) }))).max(3),
    forbidden: z.array(t(160)).max(6),
  }),
  type: z.object({
    families: z.array(obj(["name", "why"], z.object({ name: t(60), role: z.string().default(""), why: t(240) }))).min(1).max(4),
    levels: z.array(z.object({ name: t(40), sizePx: z.number(), lineHeight: z.number(), weight: z.number(), use: t(200) })).min(3).max(8),
    treatments: z.array(t(240)).max(4),
    limits: z.array(t(200)).max(6),
  }),
  form: z.object({
    grid: t(240),
    radii: listOf(z.object({ part: t(90), px: z.coerce.number() }), (k, v) => ({ part: k, px: v })).pipe(z.array(z.any()).max(8)),
    shadow: t(240),
    focus: t(200),
    layout: z.array(t(240)).max(4),
  }),
  motion: z.object({
    curves: z.array(z.object({ name: t(40), value: t(80), use: t(200) })).min(1).max(3),
    durations: z.array(z.object({ name: t(40), ms: z.number(), use: t(200) })).min(1).max(4),
    behaviors: z.array(t(240)).max(4),
  }),
  voice: z.object({
    character: t(300),
    address: listOf(obj(["channel", "form"], z.object({ channel: t(60), form: t(160) })), (k, v) => ({ channel: k, form: v })).pipe(z.array(z.any()).max(5)),
    rules: z.array(t(240)).min(3).max(6),
    banned: z.array(t(80)).max(10),
    examples: z.array(obj(["situation", "line"], z.object({ situation: t(80), line: t(240) }))).min(3).max(6),
  }),
  not: z.array(t(200)).min(3).max(6),
});
export type Guideline = z.infer<typeof GuidelineSchema>;

export const MascotConceptSchema = z.object({
  derivation: t(500),
  anatomy: z.preprocess((v) => (typeof v === "string" ? { silhouette: v } : v), z.object({ silhouette: t(300), face: z.string().default(""), proportions: z.string().default(""), colors: z.string().default("") })),
  forms: z.array(obj(["name", "job"], z.object({ name: t(40), job: t(240), size: z.string().default("") }))).min(2).max(6),
  states: z.array(obj(["name", "expression"], z.object({ name: t(40), when: z.string().default(""), expression: t(300) }))).min(4).max(8),
  rules: z.array(t(240)).min(4).max(8),
  motion: z.array(t(240)).min(2).max(5),
  scenes: listOf(obj(["place", "what"], z.object({ place: t(80), what: t(300) })), (k, v) => ({ place: k, what: v })).pipe(z.array(z.any()).min(1).max(5)),
});
export type MascotConcept = z.infer<typeof MascotConceptSchema>;

export type GuidelineFile = {
  key: string;
  version: string;
  generatedAt: string;
  guideline: Guideline;
  concept: MascotConcept | null;
  states: { name: string; file: string }[];
};

const FILE = "brand/guideline.json";

/** The guideline depends on everything a person can change: tokens, voice, rules, taste and the mascot. */
export function guidelineKey(brand: Brand): string {
  return createHash("sha256").update(JSON.stringify([brand.identity.name, brand.tokens, brand.voice, brand.rules.map((r) => r.text), brand.taste, brand.assets.mascot?.images[0]?.path ?? null])).digest("hex").slice(0, 16);
}

export function brandFacts(brand: Brand, company: CompanyContext): string {
  const { logos: _l, ...assets } = brand.assets;
  return JSON.stringify({
    identity: brand.identity,
    tokens: brand.tokens,
    assets,
    voice: brand.voice,
    rules: brand.rules.map((r) => `${r.area}: ${r.text}`),
    audit: brand.audit,
    taste: brand.taste,
    company: {
      whatTheyDo: company.overview.whatTheyDo.text,
      category: company.overview.category.text,
      mission: company.overview.mission?.text ?? null,
      idealCustomer: company.customers.idealCustomer.text,
      differentiators: company.positioning.differentiators.map((d) => d.text),
      competitors: company.positioning.competitors.map((c) => c.name),
      pillars: company.messaging.pillars.map((p) => `${p.title}: ${p.message}`),
      claims: company.messaging.claims.map((c) => c.text),
      wordsTheyUse: company.messaging.wordsTheyUse,
      wordsTheyAvoid: company.messaging.wordsTheyAvoid,
    },
  });
}

export const GUIDELINE_SYSTEM = `You are the senior brand designer at a top studio. You write the brand guideline a company's designers, writers and agents work from, at the depth of an agency guideline: every color has exactly one job, every type level has numbers, every rule can be checked.
Ground everything in the brand data, the measurements and the screenshot. Use only the brand's palette colors and fonts. Where you derive something (a ratio, a register), make it a clear, defensible call. Be concrete and short; no filler, no hype. English, except quoted brand lines and example sentences, which stay in the brand's own language.`;

export const GUIDELINE_SPEC = `Return JSON only:
{
  "core": {
    "claim": the brand's own line if it has one (quote it), otherwise one you write in its voice,
    "claimIsTheirs": true if quoted from the brand,
    "idea": the brand idea in one sentence,
    "values": 3 to 4 [ { "name": one word, "meaning": what it means for this company, "showsAs": how it shows in design or words } ],
    "metaphors": up to 4 images the name, mark or product suggest, each one sentence,
    "register": { "between": [two qualities it sits between, two to four plain words each, never a company, brand or product name], "explanation": one sentence on what it takes from each, naming no other company or product },
    "verdict": an honest judgment of the current identity: what is strong, what is generic or drifting, in 2 to 3 sentences
  },
  "color": {
    "roles": one entry per palette color [ { "hex", "name", "job": exactly one job, one sentence, "onLight": the hex to use on light grounds or null, "onDark": the hex on dark grounds or null, "never": 1 to 3 short rules } ],
    "ratio": how much of a typical screen each color or group takes, percents summing to 100,
    "gradients": [ { "name", "use": where it may appear } ] only the brand's own gradients,
    "forbidden": 2 to 6 colors, effects or combinations the brand must not use
  },
  "type": {
    "families": [ { "name", "role", "why" } ],
    "levels": 5 to 7 [ { "name": e.g. "Display", "sizePx", "lineHeight": e.g. 1.05, "weight", "use" } ],
    "treatments": up to 4 special treatments (e.g. a two-tone headline),
    "limits": 2 to 5 rules about what type never does
  },
  "form": { "grid": the base unit and grid in one sentence, "radii": [ { "part": e.g. "Buttons", "px" } ], "shadow": when shadows appear, "focus": the focus style, "layout": 2 to 4 layout rules },
  "motion": { "curves": [ { "name", "value": the CSS curve, "use" } ], "durations": [ { "name", "ms", "use" } ], "behaviors": 2 to 4 rules (what moves, what never moves) },
  "voice": {
    "character": the voice as a person, one sentence,
    "address": [ { "channel": e.g. "Website", "form": how the reader is addressed } ],
    "rules": 3 to 6 concrete writing rules,
    "banned": 4 to 10 words or phrases it never uses,
    "examples": 4 to 6 [ { "situation": e.g. "Error message", "line": a sentence in the brand's voice } ]
  },
  "not": 3 to 6 things this brand is explicitly not (looks, tones, clichés)
}`;

export const CONCEPT_SYSTEM = `You are the art director who writes the concept for a company's mascot: where it comes from, how it is built, the forms and states it takes, and the rules that keep it from being overused. Like the best mascot concepts, it gives every form one job and keeps the character rare and precise. Ground it in the picture of the mascot and the brand. English.`;

export const CONCEPT_SPEC = `Return JSON only:
{
  "derivation": where the character comes from in this brand (mark, name, product) and why that makes it theirs, 2 sentences,
  "anatomy": { "silhouette", "face": what the face is and what it never gets, "proportions", "colors": which brand colors, where },
  "forms": 3 to 5 [ { "name": e.g. "Avatar", "job": the one job of this form, "size": e.g. "16 to 32 px" } ],
  "states": exactly 6 [ { "name": one word, e.g. "Calm", "when": when it shows, "expression": how face and pose change, concretely, so it can be drawn } ],
  "rules": 4 to 8 rules of use (how many per view, minimum size, never over text, color it owns, when it stays away),
  "motion": 2 to 5 rules for how it moves (share of time at rest, blinking, the brand's easing, what it never does),
  "scenes": 2 to 4 [ { "place": a place in the product or marketing, "what": what the mascot does there } ]
}`;

export async function ask<T>(schema: z.ZodType<T>, system: string, parts: Part[], model = "gemini-4-neon"): Promise<T> {
  let call = await generate({ model, system, parts, json: true, temperature: 0.4 });
  let parsed = schema.safeParse(safe(call.text));
  if (!parsed.success) {
    const issues = parsed.error.issues.slice(0, 10).map((i) => `${i.path.join(".")}: ${i.message}`).join("\n");
    call = await generate({ model, system, json: true, temperature: 0.2, parts: [...parts, { text: `Fix these validation errors and return the JSON only:\n${issues}\n\nPrevious answer:\n${call.text}` }] });
    parsed = schema.safeParse(safe(call.text));
  }
  if (!parsed.success) {
    const i = parsed.error.issues[0];
    throw new Error(`Gemini answer did not fit at ${i?.path.join(".") || "the top"}: ${i?.message}`);
  }
  return parsed.data;
}

function safe(text: string): unknown {
  try {
    return parseJson(text);
  } catch {
    return null;
  }
}

type Picture = { data: Buffer; mimeType: string };

/** The current mascot as a picture the models can see; the raw render when there is one, for refining. */
async function mascotPicture(dir: string, brand: Brand): Promise<Picture | null> {
  const file = brand.assets.mascot?.images[0]?.path;
  if (!file) return null;
  const candidates = await readFile(within(dir, "brand/mascot/candidates.json"), "utf8").then((s) => JSON.parse(s) as { file: string | null; raw: string | null }[], () => []);
  const raw = candidates.find((c) => c.file === file)?.raw;
  if (raw) return { data: await readFile(within(dir, raw)), mimeType: raw.endsWith(".png") ? "image/png" : "image/jpeg" };
  const body = await readFile(within(dir, file));
  const ground = brand.tokens.colors.find((c) => c.role === "background")?.hex ?? "#ffffff";
  if (file.endsWith(".svg")) return { data: await svgToPng(body.toString("utf8"), 512, ground), mimeType: "image/png" };
  // A company's own mascot often has transparent glows; the model sees it on the brand's ground instead.
  const mimeType = file.endsWith(".webp") ? "image/webp" : file.endsWith(".png") ? "image/png" : "image/jpeg";
  return { data: mimeType === "image/jpeg" ? body : await flattenOnto(body, mimeType, ground), mimeType: mimeType === "image/jpeg" ? mimeType : "image/png" };
}

/** Write the guideline, the mascot concept and its states. Takes about a minute; the parts run in parallel. */
export async function writeGuideline(dir: string, brand: Brand, company: CompanyContext): Promise<GuidelineFile> {
  const facts = brandFacts(brand, company);
  const screenshot = await readFile(within(dir, "screenshot.png")).catch(() => null);
  const logo = brand.assets.logos[0]?.svg ? await svgToPng(brand.assets.logos[0].svg, 256).catch(() => null) : null;
  const mascot = await mascotPicture(dir, brand);

  const guidelineParts: Part[] = [{ text: `## Brand data\n${facts}\n\n${GUIDELINE_SPEC}` }];
  if (screenshot) guidelineParts.push({ text: "The website as it looks:" }, imagePart(screenshot));
  if (logo) guidelineParts.push({ text: "The logo:" }, imagePart(logo));

  const conceptParts: Part[] | null = mascot && brand.assets.mascot
    ? [{ text: `## Brand data\n${facts}\n\nThe mascot is called ${brand.assets.mascot.name}. ${brand.assets.mascot.personality}\n\n${CONCEPT_SPEC}` }, { text: "The mascot:" }, imagePart(mascot.data, mascot.mimeType), ...(logo ? [{ text: "The logo:" }, imagePart(logo)] : [])]
    : null;

  const [guideline, concept] = await Promise.all([
    ask(GuidelineSchema, GUIDELINE_SYSTEM, guidelineParts),
    conceptParts ? ask(MascotConceptSchema, CONCEPT_SYSTEM, conceptParts) : Promise.resolve(null),
  ]);

  // Each state is the same character, redrawn by Gemini with only expression and pose changed.
  const states: GuidelineFile["states"] = [];
  if (concept && mascot) {
    await mkdir(within(dir, "brand/mascot/states"), { recursive: true });
    const drawn = await Promise.all(concept.states.map(async (s, i) => {
      const note = `Show the same character in the state "${s.name}": ${s.expression}. One single character in one pose, centered: not a sequence, not several copies, no motion lines. Same character, same design, colors and glow; only the expression and pose change.`;
      try {
        const r = await refineCharacter(brand, { raw: mascot.data, rawType: mascot.mimeType }, note);
        const file = `brand/mascot/states/${i + 1}-${s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
        await writeFile(within(dir, file), r.png);
        return { name: s.name, file };
      } catch {
        return null;
      }
    }));
    for (const d of drawn) if (d) states.push(d);
  }

  const result: GuidelineFile = { key: guidelineKey(brand), version: brand.version, generatedAt: new Date().toISOString(), guideline, concept, states };
  await writeFile(within(dir, FILE), JSON.stringify(result, null, 2));
  await writeFile(within(dir, "brand/guideline.md"), guidelineMarkdown(brand, guideline));
  if (concept) await writeFile(within(dir, "brand/mascot-concept.md"), conceptMarkdown(brand, concept, states));
  return result;
}

const inFlight = new Map<string, Promise<GuidelineFile>>();

/**
 * Stored guideline, rewritten when the brand changed since; without access, the last stored one.
 * `write` may be a check that pays for the rewrite: it is asked only when one really starts (not for a
 * fresh copy, not to join one already running), and when it says no the stored copy stays.
 */
export async function guidelineFor(dir: string, brand: Brand, company: CompanyContext, opts: { write?: boolean | (() => boolean) } = {}): Promise<GuidelineFile> {
  const stored = await readFile(within(dir, FILE), "utf8").then((s) => JSON.parse(s) as GuidelineFile, () => null);
  if (stored && stored.key === guidelineKey(brand)) return stored;
  const keep = () => {
    if (stored) return stored;
    throw new Error("The guideline is written the first time someone with access opens this page.");
  };
  if (opts.write === false) return keep();
  const running = inFlight.get(dir);
  if (running) return running;
  if (typeof opts.write === "function" && !opts.write()) return keep();
  const job = writeGuideline(dir, brand, company)
    .then(async (written) => {
      // The skill names the concept's states and says whether brand/mascot-concept.md fits the mascot: it follows the rewrite at once.
      try {
        const { writeAgentFiles } = await import("./repo-write.ts"); // here, as repo-write.ts reaches this file through pipeline.ts
        // From the brand saved now: a correction applied while the guideline was written must not be rolled back in the files.
        const now = await readFile(within(dir, "brand.json"), "utf8").then((s) => BrandSchema.parse(JSON.parse(s)), () => brand);
        await writeAgentFiles(dir, now);
      } catch (e) {
        console.error("agent files skipped:", e instanceof Error ? e.message : e);
      }
      return written;
    })
    .finally(() => inFlight.delete(dir));
  inFlight.set(dir, job);
  return job;
}

export function guidelineMarkdown(brand: Brand, g: Guideline): string {
  const lines = [
    `# ${brand.identity.name}: brand guideline`,
    "",
    `Version ${brand.version}. Follow it for anything ${brand.identity.name} shows to the outside world.`,
    "",
    "## Core",
    "",
    `- Claim: "${g.core.claim}"${g.core.claimIsTheirs ? "" : " (proposed)"}`,
    `- Idea: ${g.core.idea}`,
    `- Register: between ${g.core.register.between.join(" and ")}. ${g.core.register.explanation}`,
    "",
    ...g.core.values.map((v) => `- **${v.name}**: ${v.meaning} ${v.showsAs}`),
    "",
    ...g.core.metaphors.map((m) => `- ${m}`),
    "",
    `Verdict: ${g.core.verdict}`,
    "",
    "## Color",
    "",
    "| Color | Job | On light | On dark | Never |",
    "|---|---|---|---|---|",
    ...g.color.roles.map((c) => `| ${c.name} \`${c.hex}\` | ${c.job} | ${c.onLight ?? ""} | ${c.onDark ?? ""} | ${c.never.join("; ")} |`),
    "",
    `Ratio on a typical screen: ${g.color.ratio.map((r) => `${r.label} ${r.percent}%`).join(", ")}.`,
    ...g.color.gradients.map((x) => `- Gradient ${x.name}: ${x.use}`),
    ...g.color.forbidden.map((f) => `- Never: ${f}`),
    "",
    "## Type",
    "",
    ...g.type.families.map((f) => `- ${f.name} (${f.role}): ${f.why}`),
    "",
    "| Level | Size | Line height | Weight | Use |",
    "|---|---|---|---|---|",
    ...g.type.levels.map((l) => `| ${l.name} | ${l.sizePx}px | ${l.lineHeight} | ${l.weight} | ${l.use} |`),
    "",
    ...g.type.treatments.map((x) => `- ${x}`),
    ...g.type.limits.map((x) => `- Never: ${x}`),
    "",
    "## Form",
    "",
    `- Grid: ${g.form.grid}`,
    `- Radii: ${g.form.radii.map((r) => `${r.part} ${r.px}px`).join(", ")}`,
    `- Shadow: ${g.form.shadow}`,
    `- Focus: ${g.form.focus}`,
    ...g.form.layout.map((x) => `- ${x}`),
    "",
    "## Motion",
    "",
    ...g.motion.curves.map((c) => `- ${c.name} \`${c.value}\`: ${c.use}`),
    ...g.motion.durations.map((d) => `- ${d.name} ${d.ms} ms: ${d.use}`),
    ...g.motion.behaviors.map((x) => `- ${x}`),
    "",
    "## Voice",
    "",
    g.voice.character,
    "",
    ...g.voice.address.map((a) => `- ${a.channel}: ${a.form}`),
    ...g.voice.rules.map((r) => `- ${r}`),
    `- Never say: ${g.voice.banned.join(", ")}`,
    "",
    ...g.voice.examples.map((e) => `- ${e.situation}: "${e.line}"`),
    "",
    "## Not us",
    "",
    ...g.not.map((n) => `- ${n}`),
    "",
  ];
  return lines.join("\n");
}

export function conceptMarkdown(brand: Brand, c: MascotConcept, states: { name: string; file: string }[]): string {
  const name = brand.assets.mascot?.name ?? "The mascot";
  return [
    `# ${name}: mascot concept for ${brand.identity.name}`,
    "",
    c.derivation,
    "",
    "## Anatomy",
    "",
    `- Silhouette: ${c.anatomy.silhouette}`,
    `- Face: ${c.anatomy.face}`,
    `- Proportions: ${c.anatomy.proportions}`,
    `- Colors: ${c.anatomy.colors}`,
    "",
    "## Forms",
    "",
    ...c.forms.map((f) => `- **${f.name}** (${f.size}): ${f.job}`),
    "",
    "## States",
    "",
    ...c.states.map((s) => {
      const file = states.find((x) => x.name === s.name)?.file;
      return `- **${s.name}**: ${s.when}. ${s.expression}${file ? ` (${file.replace("brand/", "")})` : ""}`;
    }),
    "",
    "## Rules",
    "",
    ...c.rules.map((r) => `- ${r}`),
    "",
    "## Motion",
    "",
    ...c.motion.map((m) => `- ${m}`),
    "",
    "## Scenes",
    "",
    ...c.scenes.map((s) => `- ${s.place}: ${s.what}`),
    "",
  ].join("\n");
}
