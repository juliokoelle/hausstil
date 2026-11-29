// Brand tokens -> CSS variables for the showroom, in light and dark. Readability wins over the brand where they conflict.
import type { Brand } from "./brand/schema.ts";
import { contrastRatio, parseColor, relativeLuminance } from "./check/color.ts";

const SYSTEM_FONTS = /^(-apple-system|system-ui|blinkmacsystemfont|sf pro|sf mono|helvetica|helvetica neue|arial|georgia|times|times new roman|menlo|monaco|courier|ui-[a-z-]+|sans-serif|serif|monospace)/i;

export type Mode = "light" | "dark";
type Palette = { bg: string; surface: string; text: string; muted: string; action: string; onAction: string; accent: string };

const lum = (hex: string) => relativeLuminance(parseColor(hex)!);
const contrast = (a: string, b: string) => contrastRatio(parseColor(a)!, parseColor(b)!);
const hex2 = (n: number) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, "0");
/** a mixed toward b by t (0..1), in sRGB, as hex. */
function mix(a: string, b: string, t: number): string {
  const x = parseColor(a)!;
  const y = parseColor(b)!;
  return `#${hex2(x.r + (y.r - x.r) * t)}${hex2(x.g + (y.g - x.g) * t)}${hex2(x.b + (y.b - x.b) * t)}`;
}

/**
 * Brand tokens -> CSS variables for both modes. The mode the site itself uses stays as measured; the other
 * one is built from the brand's own colors where they fit (its darkest ink as a night background, its
 * lightest tone as paper) and from neutrals tinted with its accent where they do not. Readability wins.
 */
export function brandTheme(brand: Brand): { style: Record<string, string>; native: Mode } {
  const colors = brand.tokens.colors.filter((c) => parseColor(c.hex));
  const pick = (...roles: string[]) => roles.map((r) => colors.find((c) => c.role === r)?.hex).find(Boolean);
  const hexes = [...new Set(colors.map((c) => c.hex.toLowerCase()))];

  const bg = pick("background", "surface") ?? "#ffffff";
  const native: Mode = lum(bg) > 0.4 ? "light" : "dark";
  let text = pick("text", "primary") ?? "#111111";
  if (contrast(text, bg) < 4.5) text = native === "light" ? "#17171a" : "#f5f5f6";
  let muted = pick("muted", "secondary") ?? text;
  if (contrast(muted, bg) < 3) muted = text;
  const action = pick("primary", "accent") ?? text;
  const accent = pick("accent", "primary") ?? action;
  const own: Palette = { bg, surface: pick("surface", "background") ?? bg, text, muted, action, onAction: readableOn(action), accent };
  // Cards must read too: aikido.dev's light surface #f5f5f6 sits on its dark #111111, under the guarded text #f5f5f6.
  // Such a surface is built from the background, the way the other mode builds its own.
  if (contrast(text, own.surface) < 4.5) own.surface = mix(bg, text, native === "dark" ? 0.07 : 0.035);
  // Secondary text must read on the page and on cards: step it toward the text until it does (aikido's grey did not).
  for (let t = 0.1; t <= 1 && Math.min(contrast(own.muted, bg), contrast(own.muted, own.surface)) < 4.5; t += 0.1) own.muted = mix(muted, text, Math.min(t, 1));

  const mode: Mode = native === "light" ? "dark" : "light";
  const otherBg = mode === "dark"
    ? hexes.filter((h) => lum(h) < 0.03).sort((a, b) => lum(a) - lum(b))[0] ?? mix("#0c0c0e", accent, 0.06)
    : hexes.filter((h) => lum(h) > 0.85).sort((a, b) => lum(b) - lum(a))[0] ?? mix("#fbfbfc", accent, 0.03);
  const otherText = mode === "dark"
    ? hexes.filter((h) => lum(h) > 0.6 && contrast(h, otherBg) >= 7).sort((a, b) => lum(b) - lum(a))[0] ?? "#f2f2f4"
    : hexes.filter((h) => lum(h) < 0.05 && contrast(h, otherBg) >= 7).sort((a, b) => lum(a) - lum(b))[0] ?? "#17171a";
  const otherMuted = contrast(mix(otherText, otherBg, 0.38), otherBg) >= 4.5 ? mix(otherText, otherBg, 0.38) : otherText;
  const readable = (c: string) => (contrast(c, otherBg) >= 3 ? c : null);
  const otherAction = readable(action) ?? readable(accent) ?? otherText;
  const other: Palette = {
    bg: otherBg,
    surface: mix(otherBg, otherText, mode === "dark" ? 0.07 : 0.035),
    text: otherText,
    muted: otherMuted,
    action: otherAction,
    onAction: readableOn(otherAction),
    accent: readable(accent) ?? otherText,
  };
  const [light, dark] = native === "light" ? [own, other] : [other, own];
  const vars = (prefix: string, p: Palette) => ({
    [`--${prefix}-bg`]: p.bg,
    [`--${prefix}-surface`]: p.surface,
    [`--${prefix}-text`]: p.text,
    [`--${prefix}-muted`]: p.muted,
    [`--${prefix}-line`]: `color-mix(in srgb, ${p.text} 12%, ${p.bg})`,
    [`--${prefix}-action`]: p.action,
    [`--${prefix}-on-action`]: p.onAction,
    [`--${prefix}-accent`]: p.accent,
  });

  const families = brand.tokens.typography.families;
  const family = (role: string) => families.find((f) => f.role === role) ?? families[0];
  const stack = (f: { name: string; fallback: string }) => `${fontNameVariants(f.name.split(",")[0].replace(/["']/g, "").trim()).map((n) => `'${n}'`).join(", ")}, ${f.fallback}`;
  const heading = family("heading") ?? family("display");
  const body = family("body");

  const ease = brand.tokens.motion.easing[0]?.value ?? "cubic-bezier(0.22, 1, 0.36, 1)";
  const dur = brand.tokens.motion.durationsMs[0]?.ms ?? 240;

  return {
    native,
    style: {
      ...vars("bl", light),
      ...vars("bd", dark),
      "--b-font-heading": stack(heading),
      "--b-font-body": stack(body),
      "--b-radius": `${Math.min(brand.tokens.radii.mediumPx, 16)}px`,
      "--b-radius-lg": `${Math.min(Math.max(brand.tokens.radii.largePx, brand.tokens.radii.mediumPx), 24)}px`,
      "--b-ease": /^(ease|linear|cubic-bezier)/.test(ease) ? ease : "cubic-bezier(0.22, 1, 0.36, 1)",
      "--b-dur": `${Math.min(Math.max(dur, 120), 400)}ms`,
    },
  };
}

/** White or near-black, whichever reads better on the color (WCAG contrast, not a guess from lightness). */
export function readableOn(hex: string): string {
  const c = parseColor(hex);
  if (!c) return "#ffffff";
  return contrastRatio(parseColor("#ffffff")!, c) >= contrastRatio(parseColor("#111111")!, c) ? "#ffffff" : "#111111";
}

export function isSystemFont(name: string): boolean {
  return SYSTEM_FONTS.test(name.trim());
}

/** "GeistMono" is "Geist Mono" on Google Fonts: try the name as written, then split at capitals. */
export function fontNameVariants(name: string): string[] {
  const split = name.replace(/([a-z])([A-Z])/g, "$1 $2");
  return [...new Set([name, split])];
}
