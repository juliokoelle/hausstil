// The mascot studio: every character ever proposed for a brand, kept with how it came about,
// so a person can switch between them, refine one with a note, or ask for new ideas, until it is right.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { z } from "zod";
import type { Brand } from "./brand/schema.ts";
import type { CompanyContext } from "./context/schema.ts";
import { generate, imagePart, parseJson } from "./gemini.ts";
import type { Part } from "./gemini.ts";
import { within } from "./paths.ts";
import { PRINCIPLES, refineCharacter, renderCharacter } from "./visuals/character.ts";
import type { CharacterSpec, Rendered } from "./visuals/character.ts";
import type { VisualsIndex } from "./repo.ts";

export type Candidate = {
  id: string;
  name: string;
  concept: string;
  why: string;
  personality: string;
  form: string;
  rendering?: string; // how it is rendered: medium, material, finish, light
  face?: string;
  colors?: string;
  material?: string; // older candidates only
  file: string | null; // brand/mascot/candidates/<id>.png, relative to the repository
  raw: string | null; // the render before the background was removed, for refining
  round: number;
  note?: string;
  from?: string;
  error?: string;
  createdAt: string;
};
export type Idea = Pick<Candidate, "name" | "concept" | "why" | "personality"> & CharacterSpec;

const INDEX = "brand/mascot/candidates.json";

export async function loadCandidates(dir: string): Promise<Candidate[]> {
  return readFile(within(dir, INDEX), "utf8").then((t) => JSON.parse(t) as Candidate[], () => []);
}

async function saveIndex(dir: string, list: Candidate[]): Promise<void> {
  await mkdir(within(dir, "brand/mascot/candidates"), { recursive: true });
  await writeFile(within(dir, INDEX), JSON.stringify(list, null, 2));
}

async function store(dir: string, id: string, rendered: Rendered): Promise<{ file: string; raw: string }> {
  await mkdir(within(dir, "brand/mascot/candidates"), { recursive: true });
  const file = `brand/mascot/candidates/${id}.png`;
  const raw = `brand/mascot/candidates/${id}.raw.${rendered.rawType.includes("png") ? "png" : "jpg"}`;
  await writeFile(within(dir, file), rendered.png);
  await writeFile(within(dir, raw), rendered.raw);
  return { file, raw };
}

/** Render ideas in parallel and add them to the studio as one round. */
export async function renderIdeas(dir: string, brand: Brand, ideas: Idea[], note?: string): Promise<Candidate[]> {
  const before = await loadCandidates(dir);
  const round = Math.max(0, ...before.map((c) => c.round)) + 1;
  const made = await Promise.all(
    ideas.map(async (idea, i): Promise<Candidate> => {
      const id = `r${round}-${i + 1}`;
      const base = { ...idea, id, round, note, createdAt: new Date().toISOString() };
      try {
        return { ...base, ...(await store(dir, id, await renderCharacter(brand, idea, note))) };
      } catch (e) {
        return { ...base, file: null, raw: null, error: (e as Error).message };
      }
    }),
  );
  // Only what was rendered is kept; a failed render is reported once and not stored.
  await saveIndex(dir, [...before, ...made.filter((c) => c.file)]);
  return made;
}

/** The same character, changed as the note says; it becomes a new candidate next to the old one. */
export async function refineCandidate(dir: string, brand: Brand, fromId: string, note: string): Promise<Candidate> {
  const list = await loadCandidates(dir);
  const from = list.find((c) => c.id === fromId);
  if (!from?.raw) throw new Error("That character cannot be refined.");
  const rawType = from.raw.endsWith(".png") ? "image/png" : "image/jpeg";
  const rendered = await refineCharacter(brand, { raw: await readFile(within(dir, from.raw)), rawType }, note);
  const round = Math.max(0, ...list.map((c) => c.round)) + 1;
  const id = `r${round}-1`;
  const made: Candidate = { ...from, id, round, note, from: from.id, error: undefined, createdAt: new Date().toISOString(), ...(await store(dir, id, rendered)) };
  await saveIndex(dir, [...list, made]);
  return made;
}

/** A detailed art direction is welcome; only absurd lengths are cut, never refused. */
const text = (min: number, max: number) => z.string().min(min).transform((t) => t.slice(0, max));

const IdeasSchema = z.object({
  ideas: z.array(z.object({
    name: z.string(), concept: z.string(), why: z.string(), personality: z.string(),
    form: text(10, 900), rendering: text(10, 900), face: text(2, 600), colors: text(4, 800),
  })).length(3),
});

/** What the art director sees besides the brand: the real logo and the website as it looks. */
export type IdeaRefs = { logoPng?: Buffer | null; screenshot?: Buffer | null };

/**
 * Three character ideas that differ in idea and in rendering, each fitted to the brand and to the
 * person's taste. The first three are what a person judges the whole product by, so they get the
 * strongest model and everything we know about the brand.
 */
export async function planIdeas(brand: Brand, company: CompanyContext, tried: Candidate[], note?: string, refs: IdeaRefs = {}, model = "gemini-4-neon"): Promise<Idea[]> {
  const t = brand.tokens;
  const parts: Part[] = [{
    text: `Company: ${brand.identity.name}. ${brand.identity.oneLine}
What they do: ${company.overview.whatTheyDo.text}
Audience: ${brand.identity.audience}
Voice: ${brand.voice.traits.join(", ")}.
Colors: ${t.colors.map((c) => `${c.name} ${c.hex} (${c.role}: ${c.usage})`).join("; ")}
Gradients: ${t.gradients.map((g) => `${g.name}: ${g.css}`).join("; ") || "none"}
Material of the brand: ${t.material.glass ? "liquid glass" : "no glass"}, ${t.material.grain ? "film grain" : "no grain"}
Type: ${[...new Set(t.typography.families.map((f) => f.name))].join(", ")}
Imagery: ${brand.assets.imagery.join("; ") || "unknown"}
The person's taste (chosen by them): ${brand.taste.map((x) => `${x.axis} ${x.label}`).join(", ") || "not given"}
Already tried: ${tried.map((c) => `${c.name} (${c.form}; ${c.rendering ?? c.material ?? ""})`).join("; ") || "nothing yet"}
${note ? `The person wants: ${note}\n` : ""}
Propose three mascot characters for this company. They are the first thing the person judges, so each must be strong enough to choose as it is.
- The three differ in idea: one taken from the brand's mark or name (look at the logo), one from the one object the product is about, one free character that carries the brand's personality.
- They also differ in rendering where the brand allows it, and every rendering must suit this brand: look at the website screenshot and the person's taste.
- Choose each character's face for it; do not give all three the same eyes.
- Not like what was already tried.

Return JSON only: { "ideas": [ {
  "name": a short first name,
  "concept": one sentence on what it is,
  "why": two sentences on why it fits this company, with concrete facts,
  "personality": one sentence in the brand's voice,
  "form": what it is, its silhouette and proportions, at most one distinctive detail; no style words,
  "rendering": medium, material, finish and light, chosen for this brand,
  "face": the face this character gets,
  "colors": which of the brand's hex colors go where
} ] }`,
  }];
  if (refs.logoPng) parts.push({ text: "The company's logo:" }, imagePart(refs.logoPng));
  if (refs.screenshot) parts.push({ text: "The company's website as it looks:" }, imagePart(refs.screenshot));
  const call = await generate({ model, json: true, temperature: 0.9, system: `You are the art director for company mascots.\n${PRINCIPLES}`, parts });
  return IdeasSchema.parse(parseJson(call.text)).ideas;
}

/** Every character tried for this brand. All of them are rendered by Gemini; older drawings are not shown. */
export async function studioCandidates(dir: string, _visuals: VisualsIndex | null): Promise<Candidate[]> {
  return loadCandidates(dir);
}
