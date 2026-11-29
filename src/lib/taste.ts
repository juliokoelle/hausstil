// Teach the AI your taste: four A/B pairs rendered in the brand, each choice becomes a rule.
// Works for companies without any design system, because a person only has to point.
import { z } from "zod";
import type { Brand } from "./brand/schema.ts";
import type { CompanyContext } from "./context/schema.ts";
import { generate, imagePart, parseJson } from "./gemini.ts";
import type { Part } from "./gemini.ts";
import type { StyleRef } from "./sources/read.ts";

export const AXES = [
  { axis: "tone", a: "Calm", b: "Bold", ask: "Which voice feels more like you?" },
  { axis: "density", a: "Airy", b: "Dense", ask: "How much should one screen say?" },
  { axis: "shape", a: "Soft", b: "Crisp", ask: "Which shapes feel like you?" },
  { axis: "color", a: "Restrained", b: "Vivid", ask: "How much color do you show?" },
] as const;
export type Axis = (typeof AXES)[number]["axis"];

/** Everything a card needs to render on its own, in the brand's colors and type. */
export type TastePreview = {
  headline: string;
  sub: string;
  cta: string;
  bullets: string[];
  bg: string;
  text: string;
  accent: string;
  font: string;
  radius: number;
  weight: number;
  size: number;
  density: "airy" | "dense";
  fill: "restrained" | "vivid";
};

export type TasteOption = { id: "a" | "b"; label: string; description: string; rule: string; preview: TastePreview };
export type TastePair = { axis: Axis; ask: string; options: [TasteOption, TasteOption] };
export type TasteChoice = { axis: Axis; choice: string; label: string; rule: string };
export type TasteCopy = Pick<TastePreview, "headline" | "sub" | "cta" | "bullets">;

/** One option of one axis as a card in the brand: the same card, one quality changed. */
export function previewFor(brand: Brand, axis: Axis, id: "a" | "b", copy: TasteCopy): TastePreview {
  const c = brand.tokens.colors;
  const role = (...roles: string[]) => roles.map((r) => c.find((x) => x.role === r)?.hex).find(Boolean);
  const heading = brand.tokens.typography.families.find((f) => f.role === "heading") ?? brand.tokens.typography.families[0];
  const base: TastePreview = {
    ...copy,
    bg: role("background", "surface") ?? "#ffffff",
    text: role("text", "primary") ?? "#111111",
    accent: role("primary", "accent") ?? "#111111",
    font: `'${(heading?.name ?? "system-ui").split(",")[0].replace(/['"]/g, "")}', system-ui, sans-serif`,
    radius: brand.tokens.radii.mediumPx,
    weight: 600,
    size: 30,
    density: "airy",
    fill: "restrained",
  };
  const variant: Record<Axis, { a: Partial<TastePreview>; b: Partial<TastePreview> }> = {
    tone: { a: { weight: 500, size: 28 }, b: { weight: 800, size: 36 } },
    density: { a: { density: "airy" }, b: { density: "dense", size: 24 } },
    shape: { a: { radius: 22 }, b: { radius: 2 } },
    color: { a: { fill: "restrained" }, b: { fill: "vivid" } },
  };
  return { ...base, ...variant[axis][id] };
}

const CopySchema = z.object({
  pairs: z.array(z.object({
    axis: z.enum(["tone", "density", "shape", "color"]),
    a: z.object({ headline: z.string(), sub: z.string(), cta: z.string(), bullets: z.array(z.string()), description: z.string(), rule: z.string() }),
    b: z.object({ headline: z.string(), sub: z.string(), cta: z.string(), bullets: z.array(z.string()), description: z.string(), rule: z.string() }),
  })).length(4),
});

/**
 * Sites whose look the person likes, as the taste model sees them. They may tip one option of an axis their way, in
 * the brand's own colors and type; nothing of theirs is copied.
 */
function likedSites(styles: StyleRef[]): { text: string; images: Part[] } {
  if (!styles.length) return { text: "", images: [] };
  const sites = styles.map((s) => `- ${s.host}: colors ${s.colors.join(", ") || "not measured"}; fonts ${s.fonts.join(", ") || "not measured"}`).join("\n");
  return {
    text: `\nThe person likes the look of these sites (their screenshots follow):\n${sites}\nWhere an axis has a side they lean to, let one option follow that direction in this brand's own colors and type. Never copy their colors, logo, layout or words.`,
    images: styles.flatMap((s) => [{ text: `Screenshot of ${s.host}, a site the person likes:` }, imagePart(s.screenshot)]),
  };
}

export async function planTaste(brand: Brand, company: CompanyContext, styles: StyleRef[] = [], model = "gemini-4-hydrogen"): Promise<TastePair[]> {
  const liked = likedSites(styles);
  const call = await generate({
    model,
    json: true,
    temperature: 0.6,
    system: `You write two contrasting versions of a small website card for a company, to learn its taste. Both versions use only true facts about the company. Keep them short. Write in English.`,
    parts: [{
      text: `Company: ${brand.identity.name}. ${company.overview.whatTheyDo.text}
Current voice: ${brand.voice.traits.join(", ")}.
For each axis write version a and version b of the same card (headline max 7 words, sub max 16 words, cta max 3 words, 0 to 3 short bullets):
- tone: a = calm, understated, plain; b = bold, energetic, confident.
- density: a = airy, one message, no bullets; b = dense, three concrete facts as bullets.
- shape: a = soft, generously rounded corners; b = crisp, sharp corners. Same copy for a and b, only the shapes differ.
- color: a = restrained, mostly neutral with the brand color only on the button; b = vivid, the brand color fills the whole card. Same copy for a and b.
Version a is always the first named quality of its axis (calm, airy, soft, restrained), version b the second (bold, dense, crisp, vivid); the description and rule must describe exactly that quality.
For each version also give "description" (what this choice means, one short sentence) and "rule" (the precise, checkable instruction an agent follows if this version is chosen, with concrete values where possible).
Return JSON only: { "pairs": [ { "axis": "tone"|"density"|"shape"|"color", "a": { "headline", "sub", "cta", "bullets": [], "description", "rule" }, "b": { ... } } ] } in the order tone, density, shape, color.${liked.text}`,
    }, ...liked.images],
  });
  const copy = CopySchema.parse(parseJson(call.text));

  return AXES.map((ax) => {
    const p = copy.pairs.find((x) => x.axis === ax.axis)!;
    const option = (id: "a" | "b"): TasteOption => {
      const v = p[id];
      return {
        id,
        label: id === "a" ? ax.a : ax.b,
        description: v.description,
        rule: v.rule,
        preview: previewFor(brand, ax.axis, id, { headline: v.headline, sub: v.sub, cta: v.cta, bullets: v.bullets.slice(0, 3) }),
      };
    };
    return { axis: ax.axis, ask: ax.ask, options: [option("a"), option("b")] as [TasteOption, TasteOption] };
  });
}

/** Choices become rules with source "chosen" and the taste fingerprint on the brand. */
export function applyTaste(brand: Brand, pairs: TastePair[], picks: { axis: Axis; optionId: string | null }[], version: string): Brand {
  const nextId = Math.max(0, ...brand.rules.map((r) => Number(r.id.replace(/\D/g, "")) || 0)) + 1;
  const taste: TasteChoice[] = [];
  const rules: Brand["rules"] = [];
  const area: Record<Axis, Brand["rules"][number]["area"]> = { tone: "voice", density: "layout", shape: "layout", color: "color" };
  for (const pick of picks) {
    const pair = pairs.find((p) => p.axis === pick.axis);
    const option = pair?.options.find((o) => o.id === pick.optionId);
    if (!pair || !option) continue;
    taste.push({ axis: pick.axis, choice: option.id, label: option.label, rule: option.rule });
    rules.push({ id: `r${nextId + rules.length}`, area: area[pick.axis], text: option.rule, source: "chosen", confidence: 1, sinceVersion: version });
  }
  return { ...brand, taste, rules: [...brand.rules, ...rules] };
}
