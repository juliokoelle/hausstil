// The mascot studio: every character ever proposed for a brand, kept with how it came about,
// so a person can switch between them, refine one with a note, or ask for new ideas, until it is right.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { z } from "zod";
import type { Brand } from "./brand/schema.ts";
import type { CompanyContext } from "./context/schema.ts";
import { generate, parseJson } from "./gemini.ts";
import { within } from "./paths.ts";
import { FORM_RULES, refineCharacter, renderCharacter } from "./visuals/character.ts";
import type { Material, Rendered } from "./visuals/character.ts";
import type { VisualsIndex } from "./repo.ts";

export type Candidate = {
  id: string;
  name: string;
  concept: string;
  why: string;
  personality: string;
  form: string;
  material: Material;
  file: string | null; // brand/mascot/candidates/<id>.png, relative to the repository
  raw: string | null; // the render before the background was removed, for refining
  round: number;
  note?: string;
  from?: string;
  error?: string;
  createdAt: string;
};
export type Idea = Pick<Candidate, "name" | "concept" | "why" | "personality" | "form">;

const INDEX = "brand/mascot/candidates.json";
const MATERIAL_ORDER: Material[] = ["glass", "vinyl", "chrome"];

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
      const material = MATERIAL_ORDER[i % MATERIAL_ORDER.length];
      const base = { ...idea, id, material, round, note, createdAt: new Date().toISOString() };
      try {
        return { ...base, ...(await store(dir, id, await renderCharacter(brand, idea.form, material, note))) };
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

const IdeasSchema = z.object({ ideas: z.array(z.object({ name: z.string(), concept: z.string(), why: z.string(), personality: z.string(), form: z.string().min(10).max(400) })).length(3) });

/** Three new character ideas, different from the ones already tried, following a person's note if given. */
export async function planIdeas(brand: Brand, company: CompanyContext, tried: Candidate[], note?: string, model = "gemini-4-hydrogen"): Promise<Idea[]> {
  const call = await generate({
    model,
    json: true,
    temperature: 0.8,
    system: `You are the art director for company mascots. ${FORM_RULES}`,
    parts: [{
      text: `Company: ${brand.identity.name}. ${brand.identity.oneLine}
What they do: ${company.overview.whatTheyDo.text}
Voice: ${brand.voice.traits.join(", ")}.
Already tried: ${tried.map((c) => `${c.name} (${c.form})`).join("; ") || "nothing yet"}.
${note ? `The person wants: ${note}\n` : ""}Propose three new characters, clearly different from what was tried.
Return JSON only: { "ideas": [ { "name": short first name, "concept": one sentence on what it is, "why": two sentences on why it fits this company with concrete facts, "personality": one sentence in the brand voice, "form": the form only, as FORM_RULES say } ] }`,
    }],
  });
  return IdeasSchema.parse(parseJson(call.text)).ideas;
}

/** Every character tried for this brand, the drawn options from before the studio included. */
export async function studioCandidates(dir: string, visuals: VisualsIndex | null): Promise<Candidate[]> {
  const legacy: Candidate[] = (visuals?.mascot.options ?? []).filter((o) => o.file && !o.file.startsWith("brand/mascot/candidates/")).map((o) => ({
    id: `legacy-${o.id}`, name: o.name, concept: o.concept, why: o.why, personality: "", form: "", material: "vinyl",
    file: o.file, raw: null, round: 0, createdAt: "",
  }));
  return [...legacy, ...(await loadCandidates(dir))];
}
