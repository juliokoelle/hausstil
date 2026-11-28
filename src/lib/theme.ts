// Brand tokens -> CSS variables for the showroom. Readability wins over the brand where they conflict.
import type { Brand } from "./brand/schema.ts";
import { contrastRatio, parseColor, relativeLuminance } from "./check/color.ts";

const SYSTEM_FONTS = /^(-apple-system|system-ui|blinkmacsystemfont|sf pro|sf mono|helvetica|helvetica neue|arial|georgia|times|times new roman|menlo|monaco|courier|ui-[a-z-]+|sans-serif|serif|monospace)/i;

export function brandTheme(brand: Brand): { style: Record<string, string>; fontLinks: string[] } {
  const colors = brand.tokens.colors;
  const pick = (...roles: string[]) => roles.map((r) => colors.find((c) => c.role === r)?.hex).find(Boolean);
  const bg = pick("background", "surface") ?? "#ffffff";
  const surface = pick("surface", "background") ?? bg;
  let text = pick("text", "primary") ?? "#111111";
  if (contrastRatio(parseColor(text)!, parseColor(bg)!) < 4.5) {
    text = relativeLuminance(parseColor(bg)!) > 0.4 ? "#17171a" : "#f5f5f6";
  }
  let muted = pick("muted", "secondary") ?? text;
  if (contrastRatio(parseColor(muted)!, parseColor(bg)!) < 3) muted = text;
  const action = pick("primary", "accent") ?? text;
  const onAction = readableOn(action);

  const families = brand.tokens.typography.families;
  const family = (role: string) => families.find((f) => f.role === role) ?? families[0];
  const stack = (f: { name: string; fallback: string }) => `'${f.name.replace(/'/g, "")}', ${f.fallback}`;
  const heading = family("heading") ?? family("display");
  const body = family("body");

  const ease = brand.tokens.motion.easing[0]?.value ?? "cubic-bezier(0.22, 1, 0.36, 1)";
  const dur = brand.tokens.motion.durationsMs[0]?.ms ?? 240;

  const fontLinks = [...new Set(families.map((f) => f.name))]
    .filter((n) => !SYSTEM_FONTS.test(n.trim()))
    .map((n) => `https://fonts.googleapis.com/css2?family=${encodeURIComponent(n.trim()).replace(/%20/g, "+")}:wght@400;500;600;700&display=swap`);

  return {
    style: {
      "--b-bg": bg,
      "--b-surface": surface,
      "--b-text": text,
      "--b-muted": muted,
      "--b-line": `color-mix(in srgb, ${text} 12%, ${bg})`,
      "--b-action": action,
      "--b-on-action": onAction,
      "--b-accent": pick("accent", "primary") ?? action,
      "--b-font-heading": stack(heading),
      "--b-font-body": stack(body),
      "--b-radius": `${Math.min(brand.tokens.radii.mediumPx, 16)}px`,
      "--b-radius-lg": `${Math.min(Math.max(brand.tokens.radii.largePx, brand.tokens.radii.mediumPx), 24)}px`,
      "--b-ease": /^(ease|linear|cubic-bezier)/.test(ease) ? ease : "cubic-bezier(0.22, 1, 0.36, 1)",
      "--b-dur": `${Math.min(Math.max(dur, 120), 400)}ms`,
    },
    fontLinks,
  };
}

/** White or near-black, whichever reads better on the color (WCAG contrast, not a guess from lightness). */
export function readableOn(hex: string): string {
  const c = parseColor(hex);
  if (!c) return "#ffffff";
  return contrastRatio(parseColor("#ffffff")!, c) >= contrastRatio(parseColor("#111111")!, c) ? "#ffffff" : "#111111";
}
