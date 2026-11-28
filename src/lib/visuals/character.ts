// Characters in our house style. What made Tara and Julien's figures work (one bold silhouette,
// an inflated toy-like body, one premium material, a black visor with two pill eyes, studio light)
// is written down once here, and every company's character starts from it.
import type { Brand } from "../brand/schema.ts";
import { generateImage, imagePart } from "../gemini.ts";
import { keyBackground } from "../svg-png.ts";

export const CHARACTER_MODEL = "gemini-3-pro-image";

export const MATERIALS = {
  glass: "glossy jelly glass with a soft inner glow and a thin bright rim light",
  vinyl: "soft-touch matte vinyl, like a designer toy, with a gentle sheen on the edges",
  chrome: "polished liquid chrome reflecting a soft studio, with one brand-colored inner glow",
} as const;
export type Material = keyof typeof MATERIALS;

/** How a character's form is chosen. Used when ideas are planned, before anything is rendered. */
export const FORM_RULES = `Each character is one simple object or creature from the company's world, chosen so its silhouette alone says what the company does (Tara, Starnotch's mascot, is a star because Starnotch lives in the night sky of the MacBook notch).
Describe only the form: what it is, its silhouette, at most one distinctive detail. No face (a black visor with two pill eyes is always added), no colors, no materials, no style words, no text or logos, no existing characters.
Three ideas differ in kind: an object from the product's world, an abstract shape from the brand's mark or name, a soft creature.`;

/** The first prompt for every character. It is our taste; the company only fills in form and color. */
export const ART_DIRECTION = `A premium 3D character render for a company mascot, in the style of a designer vinyl toy.
Form: one simple, bold silhouette that still reads at 32 pixels; soft, inflated, pillowy volume with rounded edges, like a balloon. Calm and confident, never goofy.
Face: a smooth black oval visor set into the front of the body, with two glowing white pill-shaped eyes. Nothing else on the face: no mouth, no nose, no eyebrows, no cheeks.
No arms or legs unless the form below asks for them; then small and stubby.
Light: soft studio light from the top left, subtle rim light, a gentle glow around the body.
Framing: perfectly centered, front view, the whole character visible with generous margin.
Never: clip art, flat illustration, stock imagery, outlines, text, logos, letters, frames, floors, shadows, sparkles outside the body.`;

/** Characters carry the brand's most saturated colors, whatever role they have in the interface. */
function palette(brand: Brand): { main: string; second: string; background: string } {
  const c = brand.tokens.colors;
  const vivid = c
    .map((x) => ({ hex: x.hex, ...hsl(x.hex) }))
    .filter((x) => x.s > 0.35 && x.l > 0.2 && x.l < 0.85)
    .sort((a, b) => b.s - a.s);
  const main = vivid[0]?.hex ?? c.find((x) => x.role === "primary")?.hex ?? "#3050ff";
  const second = vivid.find((x) => x.hex !== main && Math.abs(x.h - (vivid[0]?.h ?? 0)) > 20)?.hex ?? main;
  const background = c.find((x) => x.role === "background")?.hex ?? "#0b0b12";
  return { main, second, background };
}

function hsl(hex: string): { h: number; s: number; l: number } {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const h = d === 0 ? 0 : max === r ? 60 * (((g - b) / d) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  return { h: (h + 360) % 360, s, l };
}

export function characterPrompt(brand: Brand, form: string, material: Material, note?: string): string {
  const p = palette(brand);
  return `${ART_DIRECTION}

Company: ${brand.identity.name}. ${brand.identity.oneLine}
The character: ${form}
Material: ${MATERIALS[material]}, in ${p.main}${p.second !== p.main ? ` fading to ${p.second}` : ""}.
${note ? `The person asked for: ${note}\n` : ""}Background: one flat solid color ${p.background}, nothing else.`;
}

export type Rendered = { png: Buffer; raw: Buffer; rawType: string };

/** A new character: rendered, then cut out of its background. The raw render is kept for refining. */
export async function renderCharacter(brand: Brand, form: string, material: Material, note?: string): Promise<Rendered> {
  const ask = (f: string) => generateImage({ model: CHARACTER_MODEL, parts: [{ text: characterPrompt(brand, f, material, note) }] });
  // Safety filters sometimes refuse harmless words (an animal's name); a second try says plainly what it is.
  const image = await ask(form).catch(() => ask(`A friendly, family-safe toy figure: ${form}`));
  return { png: await keyBackground(image.data, image.mimeType), raw: image.data, rawType: image.mimeType };
}

/** The same character, changed only as the note says. This is how a person iterates until it is right. */
export async function refineCharacter(brand: Brand, current: { raw: Buffer; rawType: string }, note: string): Promise<Rendered> {
  const p = palette(brand);
  const image = await generateImage({
    model: CHARACTER_MODEL,
    parts: [
      imagePart(current.raw, current.rawType),
      { text: `This is ${brand.identity.name}'s mascot. Change it as follows: ${note}
Keep everything else identical: the same character, the same black visor with two white pill eyes, the same material and light, the same framing.
Stay within this art direction:
${ART_DIRECTION}
Background: one flat solid color ${p.background}, nothing else.` },
    ],
  });
  return { png: await keyBackground(image.data, image.mimeType), raw: image.data, rawType: image.mimeType };
}
