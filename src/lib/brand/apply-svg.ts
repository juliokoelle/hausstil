// Put a brand onto an F13 SVG: recolor to the palette and set the brand typeface.
// Charts and diagrams snap to palette colors and their tints. Illustrations keep their shading:
// the main hue family moves to the brand hue, lightness and saturation stay relative.
import type { Brand } from "./schema.ts";
import { contrastRatio, mix, parseColor, toHex } from "../check/color.ts";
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

// Visibly colored by RGB chroma. HSL saturation misleads near white: #fffcf6 has a saturation of 1.
function colored(hex: string): boolean {
  const { r, g, b } = parseColor(hex)!;
  return (Math.max(r, g, b) - Math.min(r, g, b)) / 255 >= 0.15;
}

const LEAD_ROLES = ["primary", "accent", "secondary"];

/**
 * The color a picture leads with: the first visibly colored one by role (primary, accent, secondary, then the rest),
 * null for a grey brand. The F13 request names it for emphasis and the painter paints with it, so both agree.
 */
export function leadColor(brand: Brand): string | null {
  const rank = (role: string) => LEAD_ROLES.indexOf(role) + 1 || LEAD_ROLES.length + 1;
  const lead = [...brand.tokens.colors].sort((a, b) => rank(a.role) - rank(b.role)).find((c) => colored(c.hex));
  return lead ? lead.hex.toLowerCase() : null;
}

/** The ink of a diagram: the text color where it reads on the background, else the palette color that reads best, else a neutral. */
function readableInk(brand: Brand, text: string, background: string): string {
  const on = (hex: string) => contrastRatio(parseColor(hex)!, parseColor(background)!);
  if (on(text) >= 4.5) return text;
  const best = brand.tokens.colors.map((c) => c.hex.toLowerCase()).sort((a, b) => on(b) - on(a))[0];
  if (best && on(best) >= 4.5) return best;
  return on("#17171a") > on("#f5f5f6") ? "#17171a" : "#f5f5f6";
}

const num = (attrs: string, name: string) => Number(attrs.match(new RegExp(`\\s${name}="(-?[\\d.]+)`))?.[1] ?? 0);

/** Where a shape is filled, for the labels on it: rect, circle and ellipse exactly, polygons and straight-line paths by even-odd rule. */
function filledArea(tag: string, attrs: string): ((x: number, y: number) => boolean) | null {
  if (tag === "rect") {
    if (/\swidth="100%"/.test(attrs)) return () => true;
    const [x, y, w, h] = [num(attrs, "x"), num(attrs, "y"), num(attrs, "width"), num(attrs, "height")];
    return (px, py) => px >= x && px <= x + w && py >= y && py <= y + h;
  }
  if (tag === "circle" || tag === "ellipse") {
    const [cx, cy, rx, ry] = tag === "circle" ? [num(attrs, "cx"), num(attrs, "cy"), num(attrs, "r"), num(attrs, "r")] : [num(attrs, "cx"), num(attrs, "cy"), num(attrs, "rx"), num(attrs, "ry")];
    return (px, py) => rx > 0 && ry > 0 && ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 <= 1;
  }
  // Curves and relative commands are left out: their outline is not the list of their numbers.
  const outline = tag === "polygon" ? attrs.match(/\spoints="([^"]*)"/)?.[1] : tag === "path" ? attrs.match(/\sd="([MLZ\d\s.,e-]*)"/)?.[1] : undefined;
  const rings = (outline ? (tag === "polygon" ? [outline] : outline.split(/(?=M)/)) : [])
    .map((r) => (r.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number))
    .map((r) => r.slice(0, r.length - (r.length % 2)))
    .filter((r) => r.length >= 6);
  if (!rings.length) return null;
  return (px, py) => {
    let inside = false;
    for (const r of rings) {
      for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
        if (r[i + 1] > py !== r[j + 1] > py && px < ((r[j] - r[i]) * (py - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) inside = !inside;
      }
    }
    return inside;
  };
}

const TAG = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[^\s=>/]+(?:\s*=\s*"[^"]*")?)*)\s*(\/?)>/g;
const NOT_DRAWN = new Set(["defs", "clipPath", "mask", "pattern", "symbol", "marker"]);

/** The tag with this attribute set: replaced where it is (a second one would break the SVG), else added. */
function setAttr(tag: string, name: string, value: string): string {
  const present = new RegExp(`\\s${name}="[^"]*"`);
  return present.test(tag) ? tag.replace(present, ` ${name}="${value}"`) : tag.replace(/\s*(\/?)>$/, ` ${name}="${value}"$1>`);
}

/**
 * Labels after the recoloring: one below 4.5:1 on the filled shape under its middle takes the ink or the background,
 * whichever reads better. A brand color F13 filled a key node with keeps its value while the node's black label became
 * the ink, light on a dark brand. Labels on the page or beside a swatch are not on a shape and keep their color.
 * A label across two fills, a map label over a region's border or a city label touching the next region, has no one
 * color that reads on both: where a fill within a halo's reach of its box is below 4.5:1, it gets a halo in the
 * color that reads with it.
 */
function inkOnShapes(svg: string, ink: string, background: string): string {
  const spaces: (string | null)[] = []; // per open group: the coordinate change it brings, if any
  const shapes: { space: string; fill: string; alpha: number; covers: (x: number, y: number) => boolean }[] = [];
  let hidden = 0;
  const on = (a: string, b: string) => contrastRatio(parseColor(a)!, parseColor(b)!);
  return svg.replace(TAG, (tag: string, close: string, name: string, attrs: string, selfClose: string, at: number) => {
    if (NOT_DRAWN.has(name) && !selfClose) hidden += close ? -1 : 1;
    if (name === "g" || name === "svg") {
      if (close) spaces.pop();
      else if (!selfClose) spaces.push(name === "svg" ? "svg" : (attrs.match(/\stransform="([^"]*)"/)?.[1] ?? null));
      return tag;
    }
    if (close || hidden || /\stransform=/.test(attrs)) return tag;
    const space = spaces.filter(Boolean).join(" ");
    const fill = attrs.match(/\sfill="(#[0-9a-fA-F]{6})/)?.[1].toLowerCase();
    if (!fill) return tag;
    if (name !== "text") {
      const covers = filledArea(name, attrs);
      // F13 draws land and regions see-through ("#e8e8e880", "#412bcf59"): what a label is seen on is the stack, not one fill.
      const alpha = (parseInt(attrs.match(/\sfill="#[0-9a-fA-F]{6}([0-9a-fA-F]{2})"/)?.[1] ?? "ff", 16) / 255) * Number(attrs.match(/\s(?:fill-)?opacity="([\d.]+)"/)?.[1] ?? 1);
      if (covers) shapes.push({ space, fill, alpha, covers });
      return tag;
    }
    // The label's box, from its anchor, size and length: its middle decides its color, its ends and corners whether it
    // lies across two fills (a city label's first letter on the next region, say).
    const size = num(attrs, "font-size") || 11;
    const width = (svg.slice(at + tag.length).match(/^[^<]*/)?.[0].trim().length ?? 0) * size * 0.5;
    const anchor = attrs.match(/\stext-anchor="(\w+)"/)?.[1];
    const x = num(attrs, "x") + (anchor === "middle" ? 0 : anchor === "end" ? -width / 2 : width / 2);
    const baseline = num(attrs, "y");
    const y = baseline - size * 0.35;
    // The color seen at a point: the background with every shape over it laid on in drawing order.
    const seenAt = (px: number, py: number) => shapes.filter((s) => s.space === space && s.covers(px, py))
      .reduce((c, s) => (s.alpha >= 1 ? s.fill : toHex(mix(parseColor(c)!, parseColor(s.fill)!, s.alpha))), background);
    const under = seenAt(x, y);
    let color = fill;
    if (under !== background && on(fill, under) < 4.5) {
      const [best] = [ink, background].sort((a, b) => on(b, under) - on(a, under));
      color = on(best, under) >= 4.5 ? best : on("#000000", under) > on("#ffffff", under) ? "#000000" : "#ffffff";
    }
    let out = color === fill ? tag : tag.replace(/\sfill="[^"]*"/, ` fill="${color}"`);
    const pad = size * 0.15; // as far as a halo reaches
    const points = [x - width / 2 - pad, x, x + width / 2 + pad].flatMap((px) => [baseline - size * 0.7 - pad, y, baseline + pad].map((py) => [px, py] as const));
    const fills = points.map(([px, py]) => seenAt(px, py));
    // A highlighted see-through region (not the pale land under every label) is judged by a guess at what shows through it.
    const onRegion = points.some(([px, py]) => shapes.some((s) => s.space === space && s.alpha < 1 && on(s.fill, background) >= 1.5 && s.covers(px, py)));
    if (onRegion || (new Set(fills).size > 1 && fills.some((f) => on(color, f) < 4.5))) {
      const [halo] = [background, ink].sort((a, b) => on(b, color) - on(a, color));
      const strokes = { stroke: halo, "stroke-width": String(+(size * 0.25).toFixed(3)), "paint-order": "stroke", "stroke-linejoin": "round" };
      for (const [name, value] of Object.entries(strokes)) out = setAttr(out, name, value);
    }
    return out;
  });
}

/**
 * The SVG in the brand. Diagrams lead with the color their request named; illustrations keep the hue rule their mascots
 * were drawn with, unless `hue` names the color to paint with (the studio's objects take the lead color their request
 * named). A hue that is no color by RGB chroma then marks a grey brand: the muted sage #81b09a has an HSL saturation of 0.23.
 */
export function applyBrandToSvg(input: string, brand: Brand, kind: SvgKind, hue?: string): Recolored {
  const svg = input.replace(/(fill|stroke|stop-color)="(black|white)"/g, (_, attr, name: keyof typeof NAMED) => `${attr}="${NAMED[name]}"`);
  const colors = [...new Set((svg.match(COLOR_RE) ?? []).map((c) => c.toLowerCase()))];
  const mapping: Record<string, string> = {};
  const background = roleHex(brand, ["background", "surface"]) ?? "#ffffff";
  const text = roleHex(brand, ["text", "primary"]) ?? "#111111";
  const hueColor = hue?.toLowerCase() ?? (kind === "chart" ? (leadColor(brand) ?? roleHex(brand, ["primary", "text"]) ?? "#333333") : brandHueColor(brand));
  const target = rgbToHsl(parseColor(hueColor)!);
  const ink = readableInk(brand, text, background);

  if (kind === "chart") {
    const secondaryChromatic = brand.tokens.colors.find((c) => c.hex.toLowerCase() !== hueColor && colored(c.hex))?.hex.toLowerCase();
    const tint = (t: number) => toHex(mix(parseColor(hueColor)!, parseColor(background)!, t));
    // Greys keep their place between F13's white ground and black ink, as tints of the ink toward the background in
    // the 5 % steps the checker knows: a caption (#5c5c5c) stays readable on a filled box (#d9d9d9).
    const grey = (l: number) => toHex(mix(parseColor(ink)!, parseColor(background)!, Math.round(l * 20) / 20));
    const palette = new Set(brand.tokens.colors.map((c) => c.hex.toLowerCase()));
    let chromaticSeen = 0;
    for (const c of colors) {
      const rgb = parseColor(c);
      if (!rgb) continue;
      const { s, l } = rgbToHsl(rgb);
      if (s < 0.12) mapping[c] = grey(l);
      // A brand color F13 drew because the request named it stays as it is, a light one included.
      else if (palette.has(toHex(rgb))) chromaticSeen++;
      // Light tones (water on maps, highlighted cells) stay light: a tint of the brand color.
      else if (l >= 0.85) mapping[c] = tint(0.88);
      else if (l >= 0.72) mapping[c] = tint(0.65);
      else mapping[c] = chromaticSeen++ === 0 ? hueColor : (secondaryChromatic ?? hueColor);
    }
  } else if (hue ? !colored(hueColor) : target.s < 0.25) {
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
  return { svg: kind === "chart" ? inkOnShapes(recolored, ink, background) : recolored, mapping };
}
