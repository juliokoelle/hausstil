// Put a brand onto an F13 SVG: recolor to the palette and set the brand typeface.
// Charts and diagrams snap to exact palette colors. Illustrations keep their shading:
// the main hue family moves to the brand hue, lightness and saturation stay relative.
import type { Brand } from "./schema.ts";
import { mix, parseColor, toHex } from "../check/color.ts";
import type { Rgb } from "../check/color.ts";

export type SvgKind = "chart" | "illustration";
export type Recolored = { svg: string; mapping: Record<string, string> };

type Hsl = { h: number; s: number; l: number };

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === rn ? (gn - bn) / d + (gn < bn ? 6 : 0) : max === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4;
  return { h: h * 60, s, l };
}

export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}

// 8-digit hex carries alpha; it must match before the 6-digit form.
const COLOR_RE = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)/g;
const NAMED = { black: "#000000", white: "#ffffff" } as const;

function roleHex(brand: Brand, roles: string[]): string | undefined {
  for (const role of roles) {
    const hit = brand.tokens.colors.find((c) => c.role === role);
    if (hit) return hit.hex.toLowerCase();
  }
  return undefined;
}

/** The brand's lead color: primary, then accent, then any saturated one. An accent is often reserved for one job. */
export function brandHueColor(brand: Brand): string {
  const chromatic = brand.tokens.colors.filter((c) => rgbToHsl(parseColor(c.hex)!).s > 0.25);
  const pick = chromatic.find((c) => c.role === "primary") ?? chromatic.find((c) => c.role === "accent") ?? chromatic[0];
  return (pick?.hex ?? roleHex(brand, ["primary", "text"]) ?? "#333333").toLowerCase();
}

export function applyBrandToSvg(input: string, brand: Brand, kind: SvgKind): Recolored {
  const svg = input.replace(/(fill|stroke|stop-color)="(black|white)"/g, (_, attr, name: keyof typeof NAMED) => `${attr}="${NAMED[name]}"`);
  const colors = [...new Set((svg.match(COLOR_RE) ?? []).map((c) => c.toLowerCase()))];
  const mapping: Record<string, string> = {};
  const background = roleHex(brand, ["background", "surface"]) ?? "#ffffff";
  const text = roleHex(brand, ["text", "primary"]) ?? "#111111";
  const muted = roleHex(brand, ["muted", "border", "secondary"]) ?? "#888888";
  const hueColor = brandHueColor(brand);
  const target = rgbToHsl(parseColor(hueColor)!);

  if (kind === "chart") {
    const secondaryChromatic = brand.tokens.colors.find((c) => c.hex.toLowerCase() !== hueColor && rgbToHsl(parseColor(c.hex)!).s > 0.25)?.hex.toLowerCase();
    const tint = (t: number) => toHex(mix(parseColor(hueColor)!, parseColor(background)!, t));
    let chromaticSeen = 0;
    for (const c of colors) {
      const rgb = parseColor(c);
      if (!rgb) continue;
      const { s, l } = rgbToHsl(rgb);
      if (s < 0.12) mapping[c] = l > 0.92 ? background : l < 0.2 ? text : muted;
      // Light tones (water on maps, highlighted cells) stay light: a tint of the brand color.
      else if (l >= 0.85) mapping[c] = tint(0.88);
      else if (l >= 0.72) mapping[c] = tint(0.65);
      else mapping[c] = chromaticSeen++ === 0 ? hueColor : (secondaryChromatic ?? hueColor);
    }
  } else if (target.s < 0.25) {
    // A brand without a chromatic color (black, white, greys): the mascot keeps its own colors,
    // only the darkest outlines take the brand ink. Otherwise a requested color would be washed out.
    for (const c of colors) {
      const rgb = parseColor(c);
      if (rgb && rgbToHsl(rgb).l < 0.12) mapping[c] = text;
    }
  } else {
    // Find the dominant hue family by how often its colors appear.
    const counts = new Map<number, number>();
    for (const c of svg.match(COLOR_RE) ?? []) {
      const rgb = parseColor(c);
      if (!rgb) continue;
      const hsl = rgbToHsl(rgb);
      if (hsl.s < 0.2) continue;
      const family = Math.round(hsl.h / 30) % 12;
      counts.set(family, (counts.get(family) ?? 0) + 1);
    }
    const dominant = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    for (const c of colors) {
      const rgb = parseColor(c);
      if (!rgb) continue;
      const hsl = rgbToHsl(rgb);
      if (hsl.s < 0.2 || Math.round(hsl.h / 30) % 12 !== dominant) {
        if (hsl.l < 0.12) mapping[c] = text; // outlines and pupils in the brand ink
        continue;
      }
      // Same family: take the brand hue, keep this shade's lightness, blend saturation toward the brand's.
      mapping[c] = toHex(hslToRgb({ h: target.h, s: Math.min(1, (hsl.s + target.s) / 2), l: hsl.l }));
    }
  }

  const body = brand.tokens.typography.families.find((f) => f.role === "body") ?? brand.tokens.typography.families[0];
  const fontStack = `'${body.name}', ${body.fallback}`.replace(/"/g, "'");
  const recolored = svg
    .replace(COLOR_RE, (m) => {
      const mapped = mapping[m.toLowerCase()];
      if (!mapped) return m;
      return /^#[0-9a-fA-F]{8}$/.test(m) ? `${mapped}${m.slice(7)}` : mapped; // keep the alpha
    })
    .replace(/font-family="[^"]*"/g, `font-family="${fontStack}"`)
    .replace(/font-family:\s*[^;"]+/g, `font-family: ${fontStack}`);
  return { svg: recolored, mapping };
}
