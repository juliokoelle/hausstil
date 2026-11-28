// A correction in plain words ("warmer", "no pure black") becomes a change to the brand
// plus a rule with source "corrected". The brand maintains itself, version by version.
import { z } from "zod";
import { BrandSchema, bumpVersion } from "./schema.ts";
import type { Brand } from "./schema.ts";
import { generate, parseJson } from "../gemini.ts";

const ChangeSchema = z.object({
  summary: z.string().min(3),
  colors: z
    .array(z.object({ hex: z.string().regex(/^#[0-9a-fA-F]{6}$/), name: z.string(), role: z.string(), usage: z.string() }))
    .nullable()
    .optional(),
  voice: z.object({ traits: z.array(z.string()), do: z.array(z.string()), dont: z.array(z.string()) }).nullable().optional(),
  motionPrinciple: z.string().nullable().optional(),
  addRules: z.array(z.object({ area: z.string(), text: z.string() })),
  removeRuleIds: z.array(z.string()),
});

const SYSTEM = `You maintain a company's brand system. A person gives one correction in plain words.
Change only what the correction asks for and keep everything else exactly as it is.
Colors stay true to the brand: adjust the hue, warmth or value the correction names, keep roles and names unless asked.
Every correction also becomes one precise, checkable rule an agent can follow, with concrete values.
If an existing rule now contradicts the brand, list its id to remove.
Write in English.`;

const SPEC = `Return one JSON object, nothing else:
{
  "summary": string (one sentence: what changed),
  "colors": [ { "hex": "#rrggbb", "name": string, "role": string, "usage": string } ] | null (the full palette after the change, or null if colors do not change),
  "voice": { "traits": string[], "do": string[], "dont": string[] } | null (the full voice after the change, or null),
  "motionPrinciple": string | null,
  "addRules": [ { "area": "color"|"typography"|"layout"|"motion"|"voice"|"imagery"|"logo"|"general", "text": string } ] (at least one),
  "removeRuleIds": string[]
}`;

export type Correction = { brand: Brand; summary: string; instruction: string };

export async function applyCorrection(brand: Brand, instruction: string, model = "gemini-4-hydrogen"): Promise<Correction> {
  const current = {
    colors: brand.tokens.colors,
    typography: brand.tokens.typography.families,
    motion: brand.tokens.motion.principle,
    voice: { traits: brand.voice.traits, do: brand.voice.do, dont: brand.voice.dont },
    rules: brand.rules.map((r) => ({ id: r.id, area: r.area, text: r.text })),
  };
  const call = await generate({
    model,
    system: SYSTEM,
    json: true,
    temperature: 0.2,
    parts: [{ text: `Brand: ${brand.identity.name}\nCurrent system:\n${JSON.stringify(current)}\n\nCorrection: "${instruction.slice(0, 400)}"\n\n${SPEC}` }],
  });
  const change = ChangeSchema.parse(parseJson(call.text));
  const version = bumpVersion(brand.version);

  const roles = new Set(BrandSchema.shape.tokens.shape.colors.element.shape.role.options);
  const colors = change.colors
    ? change.colors.map((c) => ({ ...c, hex: c.hex.toLowerCase(), role: (roles.has(c.role as never) ? c.role : "accent") as Brand["tokens"]["colors"][number]["role"] }))
    : brand.tokens.colors;
  const removed = new Set(change.removeRuleIds);
  const nextId = Math.max(0, ...brand.rules.map((r) => Number(r.id.replace(/\D/g, "")) || 0)) + 1;
  const areas = new Set(["color", "typography", "layout", "motion", "voice", "imagery", "logo", "general"]);

  const next: Brand = {
    ...brand,
    tokens: {
      ...brand.tokens,
      colors,
      motion: { ...brand.tokens.motion, principle: change.motionPrinciple ?? brand.tokens.motion.principle },
    },
    voice: change.voice ? { ...brand.voice, ...change.voice } : brand.voice,
    rules: [
      ...brand.rules.filter((r) => !removed.has(r.id)),
      ...change.addRules.map((r, i) => ({
        id: `r${nextId + i}`,
        area: (areas.has(r.area) ? r.area : "general") as Brand["rules"][number]["area"],
        text: r.text,
        source: "corrected" as const,
        confidence: 1,
        sinceVersion: version,
      })),
    ],
  };
  return { brand: BrandSchema.parse(next), summary: change.summary, instruction };
}
