// Company characters. What makes a mascot work is written down once as principles; the form, the way it
// is rendered and its face are decided per idea, for each brand, so three ideas can look truly different.
import type { Brand } from "../brand/schema.ts";
import { generateImage, imagePart } from "../gemini.ts";
import { keyBackground } from "../svg-png.ts";

// The strongest image model this key can use. Gemini 4 can render images too, but not in our region.
export const CHARACTER_MODEL = "gemini-3-pro-image";

/** Our taste for characters: principles, not a fixed look. Learned from Starnotch's Tara and Staffel's Balken. */
export const PRINCIPLES = `What makes a company mascot work:
- One idea, taken from the brand itself: its mark, its name, or the one object its product is about. Staffel's mascot is the yellow bar from its own logo that stood up; Starnotch's Tara is a star because Starnotch lives in the night sky of the MacBook notch.
- A silhouette that still reads as a 32-pixel avatar.
- A minimal face that gives it life, chosen for this character: usually just two eyes (pills, dots, arcs, small lights, a visor only where it fits). A mouth only if the character needs one.
- Calm and confident, friendly, never goofy or childish.
- Rendered with care in a style that suits the brand: flat and clean for a flat, typographic brand; soft 3D like a designer toy for a playful or premium one; glass, glow or chrome only where the brand itself has them.
- The brand's colors, used the way the brand uses them: an accent stays an accent.
- Never: clip art, stock illustration, generic 3D robots, text, letters, logos, frames, floors, cast shadows, busy backgrounds.`;

/** One character idea, as the art director planned it for this brand. */
export type CharacterSpec = {
  form: string; // what it is, its silhouette and proportions
  rendering: string; // medium, material, finish and light, chosen for the brand
  face: string; // the face this character gets, or "no face"
  colors: string; // which brand colors go where
};

function background(brand: Brand): string {
  return brand.tokens.colors.find((x) => x.role === "background")?.hex ?? "#0b0b12";
}

export function characterPrompt(brand: Brand, spec: CharacterSpec, note?: string): string {
  return `A mascot character for ${brand.identity.name}: ${brand.identity.oneLine}

${PRINCIPLES}

The character: ${spec.form}
Rendering: ${spec.rendering}
Face: ${spec.face}
Colors: ${spec.colors}
${note ? `The person asked for: ${note}\n` : ""}Framing: centered, the whole character visible with generous margin, nothing else in the picture.
Background: one flat solid color ${background(brand)}, nothing else.`;
}

export type Rendered = { png: Buffer; raw: Buffer; rawType: string };

/** A new character: rendered, then cut out of its background. The raw render is kept for refining. */
export async function renderCharacter(brand: Brand, spec: CharacterSpec, note?: string): Promise<Rendered> {
  const ask = (s: CharacterSpec) => generateImage({ model: CHARACTER_MODEL, parts: [{ text: characterPrompt(brand, s, note) }] });
  // Safety filters sometimes refuse harmless words (an animal's name); a second try says plainly what it is.
  const image = await ask(spec).catch(() => ask({ ...spec, form: `A friendly, family-safe toy figure: ${spec.form}` }));
  return { png: await keyBackground(image.data, image.mimeType), raw: image.data, rawType: image.mimeType };
}

/** The same character, changed only as the note says. This is how a person iterates until it is right. */
export async function refineCharacter(brand: Brand, current: { raw: Buffer; rawType: string }, note: string): Promise<Rendered> {
  const image = await generateImage({
    model: CHARACTER_MODEL,
    parts: [
      imagePart(current.raw, current.rawType),
      { text: `This is ${brand.identity.name}'s mascot. Change it as follows: ${note}
Keep everything else identical: the same character, face, colors, material, light and framing.
${PRINCIPLES}
Background: one flat solid color ${background(brand)}, nothing else.` },
    ],
  });
  return { png: await keyBackground(image.data, image.mimeType), raw: image.data, rawType: image.mimeType };
}
