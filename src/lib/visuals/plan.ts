// Gemini turns brand + company context into drawing requests for F13:
// three mascot options for a person to choose from, and charts, diagrams and maps of the company.
import { z } from "zod";
import type { Brand } from "../brand/schema.ts";
import type { CompanyContext } from "../context/schema.ts";
import { generate, parseJson } from "../gemini.ts";
import type { GeminiResult } from "../gemini.ts";

export const MascotOptionSchema = z.object({
  id: z.enum(["a", "b", "c"]),
  name: z.string(),
  concept: z.string(),
  why: z.string(),
  personality: z.string(),
  request: z.string().min(20).max(600),
});
export type MascotOption = z.infer<typeof MascotOptionSchema>;

export const VisualPlanSchema = z.object({
  mascotOptions: z.array(MascotOptionSchema).length(3),
  visuals: z
    .array(z.object({
      id: z.string().regex(/^[a-z0-9-]+$/),
      title: z.string(),
      kind: z.enum(["chart", "diagram", "map"]),
      request: z.string().min(10).max(600),
      basedOn: z.string(),
    }))
    .min(3)
    .max(6),
});
export type VisualPlan = z.infer<typeof VisualPlanSchema>;

const F13_RULES = `A drawing model called F13 makes the pictures. It takes one request in words and returns one SVG. It has no memory between requests.
How F13 must be asked:
- Name the kind of picture first: "bar chart of ...", "line chart of ...", "2x2 matrix of ...", "timeline of ...", "flowchart of ...", "mind map of ...", "org chart: ...", "map of ...". Without it you get a drawing of a thing.
- Put all data into the request, in plain words, e.g. "bar chart of plans by monthly price: Starter 49, Growth 199".
- Maps: name the place, then what to mark or highlight.
- Drawings: name one thing, its look, pose and view.
- Never ask for colors or fonts; the brand is applied afterwards.`;

const SYSTEM = `You are the art director of a brand team. You plan the pictures that make a company's context visible.
${F13_RULES}
Use only facts from the context you are given. Write in English.`;

const SPEC = `Return one JSON object, nothing else:
{
  "mascotOptions": [ three clearly different directions, ids "a", "b", "c":
    { "id": "a"|"b"|"c",
      "name": string (a short first name),
      "concept": string (what the mascot is, one sentence),
      "why": string (why it fits THIS company, citing concrete facts from the context, two sentences),
      "personality": string (one sentence, in the brand's voice),
      "request": string (the full F13 request: one friendly character, full body, waving, simple flat illustration, with its species or object, body shape and one or two distinctive features) }
  ] (make the three differ in kind: e.g. an animal, an object from the product's world, an abstract character; all original, no existing characters or logos),
  "visuals": [ { "id": string (kebab-case), "title": string, "kind": "chart"|"diagram"|"map", "request": string (full F13 request with data), "basedOn": string (which facts) } ] (4 to 6: a 2x2 positioning matrix against named competitors, a map of the headquarters region if known, a timeline of dated milestones if known, a chart of pricing plans if public, a mind map of the messaging pillars, a flowchart of how the product works)
}
Skip a visual when the context lacks its facts.`;

export async function planVisuals(brand: Brand, company: CompanyContext, model = "gemini-4-neon"): Promise<{ plan: VisualPlan; call: GeminiResult }> {
  const context = { name: brand.identity.name, oneLine: brand.identity.oneLine, voice: brand.voice.traits, imagery: brand.assets.imagery, taste: brand.taste, chosenRules: brand.rules.filter((r) => r.source !== "extracted").map((r) => r.text), company };
  const parts = [{ text: `## Context\n${JSON.stringify(context)}\n\n${SPEC}` }];
  let call = await generate({ model, system: SYSTEM, parts, json: true, temperature: 0.7 });
  let parsed = VisualPlanSchema.safeParse(safeJson(call.text));
  if (!parsed.success) {
    const error = parsed.error.issues.slice(0, 10).map((i) => `${i.path.join(".")}: ${i.message}`).join("\n");
    call = await generate({ model, system: SYSTEM, json: true, temperature: 0.4, parts: [...parts, { text: `Fix these validation errors and return the JSON only:\n${error}\n\nPrevious answer:\n${call.text}` }] });
    parsed = VisualPlanSchema.safeParse(safeJson(call.text));
    if (!parsed.success) throw new Error(`Visual plan invalid: ${parsed.error.issues[0]?.message}`);
  }
  return { plan: parsed.data, call };
}

/** Rewrite the chosen mascot's request so it follows the person's comment. */
export async function refineMascot(option: MascotOption, comment: string, model = "gemini-4-hydrogen"): Promise<MascotOption> {
  const call = await generate({
    model,
    system: `You adjust a mascot design for a brand team.\n${F13_RULES}`,
    json: true,
    temperature: 0.3,
    parts: [{ text: `Current mascot:\n${JSON.stringify(option)}\n\nThe person who chose it says: "${comment.slice(0, 500)}"\n\nReturn the same JSON object with "request" (and if needed "concept" and "personality") changed to follow the comment. Keep id, name and everything the comment does not touch.` }],
  });
  const parsed = MascotOptionSchema.safeParse(safeJson(call.text));
  return parsed.success ? { ...parsed.data, id: option.id } : option;
}

function safeJson(text: string): unknown {
  try {
    return parseJson(text);
  } catch {
    return null;
  }
}

/** The company's own mascot, from its files: named and described in the brand voice, never redrawn. */
export async function describeOwnMascot(brand: Brand, image: { name: string; mimeType: string; data: string }, model = "gemini-4-hydrogen"): Promise<MascotOption> {
  const fromFile = image.name.replace(/\.[a-z]+$/i, "").replace(/^.*\//, "").replace(/^mascot[-_ ]*/i, "").replace(/[-_]+/g, " ").trim();
  const call = await generate({
    model,
    json: true,
    temperature: 0.4,
    system: "You describe a company's existing mascot for its brand guideline. Describe only what you see. English.",
    parts: [
      { text: `Company: ${brand.identity.name}. ${brand.identity.oneLine}\nVoice: ${brand.voice.traits.join(", ")}.${fromFile ? ` The mascot is called ${fromFile}.` : ""}\nReturn JSON only: { "name": string, "concept": one sentence on what it is and looks like, "why": one sentence on why it fits the company, "personality": one sentence in the brand voice }` },
      { inlineData: { mimeType: image.mimeType, data: image.data } },
    ],
  });
  const d = z.object({ name: z.string(), concept: z.string(), why: z.string(), personality: z.string() }).parse(safeJson(call.text));
  const name = fromFile ? fromFile.replace(/\b\w/g, (c) => c.toUpperCase()) : d.name;
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  return { id: "a", name, concept: cap(d.concept), why: cap(d.why), personality: cap(d.personality), request: `The company's own mascot ${name}, used as it is.` };
}
