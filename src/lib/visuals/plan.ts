// Gemini turns brand + company context into drawing requests for F13:
// a mascot in three poses and charts, diagrams and maps that show what the company is.
import { z } from "zod";
import type { Brand } from "../brand/schema.ts";
import type { CompanyContext } from "../context/schema.ts";
import { generate, parseJson } from "../gemini.ts";
import type { GeminiResult } from "../gemini.ts";

export const VisualPlanSchema = z.object({
  mascot: z.object({
    name: z.string(),
    concept: z.string(),
    personality: z.string(),
    character: z.string(),
    poses: z.object({ waving: z.string(), thinking: z.string(), celebrating: z.string() }),
  }),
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

const SYSTEM = `You are the art director of a brand team. You plan the pictures that make a company's context visible.
A drawing model called F13 makes the pictures. It takes one request in words and returns one SVG. It has no memory between requests.
How F13 must be asked:
- Name the kind of picture first: "bar chart of ...", "line chart of ...", "2x2 matrix of ...", "timeline of ...", "flowchart of ...", "mind map of ...", "org chart: ...", "map of ...". Without it you get a drawing of a thing.
- Put all data into the request, in plain words, e.g. "bar chart of plans by monthly price: Starter 49, Growth 199".
- Maps: name the place, then what to mark or highlight.
- Drawings: name one thing, its pose and view.
- Never ask for colors or fonts; the brand is applied afterwards.
Use only facts from the context you are given. Write in English.`;

const SPEC = `Return one JSON object, nothing else:
{
  "mascot": {
    "name": string (a short first name),
    "concept": string (what the mascot is and why it fits this company, one sentence),
    "personality": string (one sentence, in the brand's voice),
    "character": string (the exact look, repeated word for word in every pose so the three drawings match: species or object, body shape, one or two distinctive features; friendly, simple flat illustration, full body),
    "poses": { "waving": string, "thinking": string, "celebrating": string } (each a full F13 request: the character description followed by the pose)
  },
  "visuals": [ { "id": string (kebab-case), "title": string, "kind": "chart"|"diagram"|"map", "request": string (full F13 request with data), "basedOn": string (which facts) } ] (4 to 6: a 2x2 positioning matrix against named competitors, a map of the headquarters region if known, a timeline of dated milestones if known, a chart of pricing plans if public, a mind map of the messaging pillars, a flowchart of how the product works)
}
Skip a visual when the context lacks its facts. The mascot must be original: no existing characters or logos.`;

export async function planVisuals(brand: Brand, company: CompanyContext, model = "gemini-4-neon"): Promise<{ plan: VisualPlan; call: GeminiResult }> {
  const context = {
    name: brand.identity.name,
    oneLine: brand.identity.oneLine,
    voice: brand.voice.traits,
    imagery: brand.assets.imagery,
    company,
  };
  const parts = [{ text: `## Context\n${JSON.stringify(context)}\n\n${SPEC}` }];
  let call = await generate({ model, system: SYSTEM, parts, json: true, temperature: 0.6 });
  let parsed = VisualPlanSchema.safeParse(safeJson(call.text));
  if (!parsed.success) {
    const error = parsed.error.issues.slice(0, 10).map((i) => `${i.path.join(".")}: ${i.message}`).join("\n");
    call = await generate({ model, system: SYSTEM, json: true, temperature: 0.4, parts: [...parts, { text: `Fix these validation errors and return the JSON only:\n${error}\n\nPrevious answer:\n${call.text}` }] });
    parsed = VisualPlanSchema.safeParse(safeJson(call.text));
    if (!parsed.success) throw new Error(`Visual plan invalid: ${parsed.error.issues[0]?.message}`);
  }
  return { plan: parsed.data, call };
}

function safeJson(text: string): unknown {
  try {
    return parseJson(text);
  } catch {
    return null;
  }
}
