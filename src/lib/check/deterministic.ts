// Checks that need no judgment: palette, fonts, contrast. Tone and coherence are
// judged separately by a model; this part is exact and free.
import type { Brand } from "../brand/schema.ts";
import { contrastRatio, deltaE, mix, parseColor, toHex } from "./color.ts";
import type { Rgb } from "./color.ts";

export type Finding = {
  severity: "error" | "warning";
  area: "color" | "typography" | "contrast";
  message: string;
  evidence: string;
};

export type DeterministicResult = { findings: Finding[]; score: number };

export type UsedStyles = {
  colors: string[];
  fonts: string[];
  textPairs: { foreground: string; background: string; sample?: string }[];
};

const NEUTRALS = ["#ffffff", "#000000"];
const GENERIC_FONTS = new Set(["serif", "sans-serif", "monospace", "system-ui", "ui-sans-serif", "ui-serif", "ui-monospace", "inherit", "initial", "-apple-system", "blinkmacsystemfont"]);
const SAME_COLOR = 6; // deltaE: indistinguishable for a viewer
const NEAR_COLOR = 14; // deltaE: probably meant to be the brand color

export function checkDeterministic(brand: Brand, used: UsedStyles): DeterministicResult {
  const findings: Finding[] = [];
  const palette = [...brand.tokens.colors.map((c) => c.hex), ...NEUTRALS].map((h) => ({ hex: h.toLowerCase(), rgb: parseColor(h)! }));

  for (const raw of new Set(used.colors.map((c) => c.toLowerCase()))) {
    const rgb = parseColor(raw);
    if (!rgb) continue;
    const nearest = palette
      .map((p) => ({ ...p, distance: deltaE(rgb, p.rgb) }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (nearest.distance <= SAME_COLOR) continue;
    if (isTintOfPalette(rgb, palette.map((p) => p.rgb), background(brand))) continue;
    const name = brand.tokens.colors.find((c) => c.hex.toLowerCase() === nearest.hex)?.name ?? nearest.hex;
    findings.push(
      nearest.distance <= NEAR_COLOR
        ? { severity: "warning", area: "color", message: `${toHex(rgb)} is close to ${name} (${nearest.hex}) but not the same.`, evidence: raw }
        : { severity: "error", area: "color", message: `${toHex(rgb)} is not in the brand palette.`, evidence: raw },
    );
  }

  const brandFonts = new Set(brand.tokens.typography.families.map((f) => normalizeFont(f.name)));
  for (const raw of new Set(used.fonts)) {
    const family = normalizeFont(raw.split(",")[0]);
    if (!family || GENERIC_FONTS.has(family) || brandFonts.has(family)) continue;
    findings.push({ severity: "error", area: "typography", message: `Font "${raw.split(",")[0].trim()}" is not a brand font.`, evidence: raw });
  }

  for (const pair of used.textPairs) {
    const fg = parseColor(pair.foreground);
    const bg = parseColor(pair.background);
    if (!fg || !bg) continue;
    const ratio = contrastRatio(fg, bg);
    if (ratio < 4.5) {
      findings.push({
        severity: ratio < 3 ? "error" : "warning",
        area: "contrast",
        message: `Text contrast ${ratio.toFixed(2)}:1 is below 4.5:1.`,
        evidence: `${pair.foreground} on ${pair.background}${pair.sample ? `: "${pair.sample}"` : ""}`,
      });
    }
  }

  const penalty = findings.reduce((sum, f) => sum + (f.severity === "error" ? 15 : 5), 0);
  return { findings, score: Math.max(0, 100 - penalty) };
}

/** Pull colors and font families out of SVG or HTML markup. */
export function stylesFromMarkup(markup: string): UsedStyles {
  const colors = [
    ...(markup.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) ?? []),
    ...(markup.match(/rgba?\([^)]*\)/g) ?? []),
  ];
  const fonts = [...markup.matchAll(/font-family\s*[:=]\s*["']?([^;"'>]+)/gi)].map((m) => m[1].trim());
  return { colors, fonts, textPairs: [] };
}

function background(brand: Brand): Rgb {
  const bg = brand.tokens.colors.find((c) => c.role === "background") ?? brand.tokens.colors.find((c) => c.role === "surface");
  return parseColor(bg?.hex ?? "#ffffff")!;
}

/** Tints (a palette color blended toward the background) count as on-brand, as in most design systems. */
function isTintOfPalette(rgb: Rgb, palette: Rgb[], bg: Rgb): boolean {
  for (const p of palette) {
    for (let t = 0.05; t < 0.96; t += 0.05) {
      if (deltaE(rgb, mix(p, bg, t)) <= SAME_COLOR) return true;
    }
  }
  return false;
}

function normalizeFont(name: string): string {
  return name.replace(/["']/g, "").trim().toLowerCase();
}
