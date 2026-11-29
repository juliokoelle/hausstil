// Brand tokens -> the files a coding agent drops into a project: CSS custom properties (brand/tokens.css),
// a Tailwind v4 theme (brand/tailwind.css) and W3C Design Tokens (brand/tokens.json, DTCG 2025.10).
// All three use one set of names, kebab-case and taken from roles and names, never from positions,
// so code written against one version still works against the next.
import type { Brand } from "./brand/schema.ts";
import { ColorRole, isSafeGradient } from "./brand/schema.ts";
import { contrastRatio, parseColor, relativeLuminance, toHex } from "./check/color.ts";
import type { Rgb } from "./check/color.ts";
import { fontNameVariants } from "./theme.ts";

type Color = Brand["tokens"]["colors"][number];
export type Mode = "light" | "dark";
type Decl = [name: string, value: string];
type Section = [title: string, decls: Decl[]];
type Entry = [key: string, token: object];

const LEVELS = ["display", "h1", "h2", "h3", "body", "small", "caption"];
const GENERIC = new Set(["serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded", "math", "emoji", "fangsong"]);
const TRACKING = /^(?:normal|0|-?\d*\.?\d+(?:px|em|rem))$/;
const EASING = /^(?:linear|ease|ease-in|ease-out|ease-in-out|step-start|step-end|cubic-bezier\(\s*-?[\d.]+(?:\s*,\s*-?[\d.]+){3}\s*\)|steps\(\s*\d+\s*(?:,\s*(?:jump-start|jump-end|jump-none|jump-both|start|end)\s*)?\)|linear\([\d\s.,%-]+\))$/i;
const CURVES: Record<string, number[]> = { linear: [0, 0, 1, 1], ease: [0.25, 0.1, 0.25, 1], "ease-in": [0.42, 0, 1, 1], "ease-out": [0, 0, 0.58, 1], "ease-in-out": [0.42, 0, 0.58, 1] };

/** "Obsidian Slate" -> "obsidian-slate", "GeistMono" -> "geist-mono", "Rosé" -> "rose". */
export function kebab(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Names in one namespace, in the brand's order: a name already given gets -2, -3. */
function namer(): (wanted: string, fallback: string) => string {
  const given = new Set<string>();
  return (wanted, fallback) => {
    const base = kebab(wanted) || fallback;
    let name = base;
    for (let i = 2; given.has(name); i++) name = `${base}-${i}`;
    given.add(name);
    return name;
  };
}

const round = (n: number) => Math.round(n * 1e4) / 1e4;
const num = (n: number) => String(round(n));
const lightGround = (hex: string) => relativeLuminance(parseColor(hex)!) > 0.4; // the line theme.ts draws
const contrast = (a: string, b: string) => contrastRatio(parseColor(a)!, parseColor(b)!);
// Quotes, backslashes, semicolons, braces and line breaks could end a declaration; no family name needs them.
const cleanName = (s: string) => s.replace(/["'\\;{}<>\p{Cc}]/gu, "").replace(/\s+/g, " ").trim();

/** Every "(" closed in order. Gradients need no [] and no quotes, so those never pass: an open one ends the file's CSS. */
function closed(css: string): boolean {
  let depth = 0;
  for (const ch of css) {
    if (ch === "(") depth++;
    else if (ch === ")" && --depth < 0) return false;
  }
  return depth === 0 && !/["'[\]]/.test(css);
}

function fontStack(f: { name: string; role: string; fallback: string }): string[] {
  const own = cleanName(f.name.split(",")[0]);
  const names = [...(own ? fontNameVariants(own) : []), ...f.fallback.split(",").map(cleanName)].filter(Boolean);
  const stack = names.filter((n, i) => names.findIndex((m) => m.toLowerCase() === n.toLowerCase()) === i);
  // A stack without a generic family ends in Times wherever the fonts are missing.
  if (!stack.some((n) => GENERIC.has(n.toLowerCase()))) stack.push(f.role === "mono" ? "monospace" : "sans-serif");
  return stack;
}

// Generic families and -apple-system only work unquoted; other one-word names may go bare, the rest are quoted.
const RESERVED = new Set(["inherit", "initial", "unset", "revert", "revert-layer", "default"]);
const cssStack = (stack: string[]) => stack.map((n) => (GENERIC.has(n.toLowerCase()) || (/^-?[a-z_][\w-]*$/i.test(n) && !RESERVED.has(n.toLowerCase())) ? n : `"${n}"`)).join(", ");

// A page is where text reads (4.5:1, WCAG AA) and the primary stands out (3:1); muted is often below that on the brand's own page.
const INK: [role: string, min: number][] = [["text", 4.5], ["primary", 3]];

/** Role colors per mode (colors[i] belongs to modes[i]) and every color by its own name. */
function colorTokens(colors: Color[]) {
  const reads = (page: Color) =>
    INK.every(([role, min]) => {
      const ink = colors.filter((c) => c.role === role);
      return !ink.length || ink.some((c) => contrast(c.hex, page.hex) >= min);
    });
  const backgrounds = colors.filter((c) => c.role === "background");
  // A dark footer band on a light site is no dark mode: a background the ink does not read on keeps only its own name.
  const readable = backgrounds.filter(reads);
  const pages = readable.length ? readable : backgrounds;
  const both = readable.some((c) => lightGround(c.hex)) && readable.some((c) => !lightGround(c.hex));
  const ground = pages[0] ?? colors.find((c) => c.role === "surface");
  const modes: Mode[] = both ? ["light", "dark"] : [ground && !lightGround(ground.hex) ? "dark" : "light"];
  const pageOf = (m: Mode) => pages.find((c) => lightGround(c.hex) === (m === "light"))!;
  // Grounds go by lightness; ink and accents take the one that reads best on that mode's page.
  const pick = (own: Color[], role: string, m: Mode) =>
    role === "background" || role === "surface"
      ? (own.find((c) => lightGround(c.hex) === (m === "light")) ?? pageOf(m))
      : own.reduce((best, c) => (contrast(c.hex, pageOf(m).hex) > contrast(best.hex, pageOf(m).hex) ? c : best));
  const name = namer();
  const roles = ColorRole.options.flatMap((role) => {
    const own = role === "background" ? pages : colors.filter((c) => c.role === role);
    if (!both) return own.map((c) => ({ key: name(role, role), role, colors: [c] }));
    return own.length ? [{ key: name(role, role), role, colors: modes.map((m) => pick(own, role, m)) }] : [];
  });
  const taken = new Map(roles.map((r) => [r.key, r.colors[0].hex.toLowerCase()]));
  const palette = colors.flatMap((c) => {
    const k = kebab(c.name);
    // A color named after its role ("Background") already has that name.
    if (!k || taken.get(k) === c.hex.toLowerCase()) return [];
    return [{ key: name(k, k), color: c }];
  });
  return { modes, roles, palette };
}

export type BrandTokens = ReturnType<typeof brandTokens>;

/** Every token under its stable name: the one source for the three files and for the skill that names them. */
export function brandTokens(brand: Brand) {
  const t = brand.tokens;
  const { modes, roles, palette } = colorTokens(t.colors.filter((c) => parseColor(c.hex)));
  const fontName = namer();
  const fonts = t.typography.families.map((f) => ({ key: fontName(f.role, f.role), role: f.role, family: cleanName(f.name.split(",")[0]), stack: fontStack(f) }));
  const fontFor = (...wanted: string[]) => (wanted.map((r) => fonts.find((f) => f.role === r)).find(Boolean) ?? fonts[0]).key;
  const textName = namer();
  const text = [...t.typography.scale]
    .sort((a, b) => LEVELS.indexOf(a.name) - LEVELS.indexOf(b.name))
    .map((s) => ({
      key: textName(s.name, "text"),
      sizePx: s.sizePx,
      lineHeight: s.lineHeight,
      weight: s.weight,
      tracking: TRACKING.test(s.letterSpacing.trim()) ? s.letterSpacing.trim() : null,
      font: s.name === "display" ? fontFor("display", "heading") : /^h\d$/.test(s.name) ? fontFor("heading", "display") : fontFor("body"),
    }));
  const easeName = namer();
  // "ease-out" is --ease-out, not --ease-ease-out, so Tailwind's own ease-out class takes the brand's curve.
  const ease = t.motion.easing.filter((e) => EASING.test(e.value.trim())).map((e) => ({ key: easeName(kebab(e.name).replace(/^ease(-|$)/, ""), "default"), value: e.value.trim() }));
  const durationName = namer();
  const durations = t.motion.durationsMs.map((d) => ({ key: durationName(d.name, "default"), ms: d.ms }));
  const gradientName = namer();
  // An open comment or bracket would swallow every token after it.
  const gradients = t.gradients
    .filter((g) => isSafeGradient(g.css) && !/\/\*|\*\//.test(g.css) && closed(g.css))
    .map((g) => ({ key: gradientName(g.name, "gradient"), name: g.name, css: g.css.replace(/\s+/g, " ").trim(), usage: g.usage }));
  const radii: [string, number][] = [["sm", t.radii.smallPx], ["md", t.radii.mediumPx], ["lg", t.radii.largePx]];
  if (t.radii.pill) radii.push(["pill", 9999]);
  return {
    modes,
    roles,
    palette,
    fonts,
    text,
    space: { unitPx: t.spacing.basePx, steps: [...new Set(t.spacing.scale)].sort((a, b) => a - b).map((px) => ({ key: kebab(num(px)), px })) },
    radii,
    ease,
    durations,
    gradients,
  };
}

/** Names this brand really has, for usage lines: an example never points at a token that does not exist. */
export function examples(k: BrandTokens) {
  const role = (...wanted: string[]) => (wanted.map((r) => k.roles.find((x) => x.role === r)).find(Boolean) ?? k.roles[0])?.key;
  const font = (role: string) => (k.fonts.find((f) => f.role === role) ?? k.fonts[0]).key;
  return { ground: role("background", "surface"), ink: role("text", "primary"), heading: font("heading"), body: font("body"), level: (k.text.find((s) => s.key === "h1") ?? k.text[0])?.key };
}

function sections(k: BrandTokens): Section[] {
  const all: Section[] = [
    ["Colors by role", k.roles.map((r): Decl => [`--color-${r.key}`, r.colors[0].hex.toLowerCase()])],
    ["Colors by name", k.palette.map((p): Decl => [`--color-${p.key}`, p.color.hex.toLowerCase()])],
    ["Fonts", k.fonts.map((f): Decl => [`--font-${f.key}`, cssStack(f.stack)])],
    [
      "Type scale: the size, with line height, letter spacing and weight beside it",
      k.text.flatMap((s): Decl[] => [
        [`--text-${s.key}`, `${num(s.sizePx)}px`],
        [`--text-${s.key}--line-height`, num(s.lineHeight)],
        ...(s.tracking ? [[`--text-${s.key}--letter-spacing`, s.tracking] as Decl] : []),
        [`--text-${s.key}--font-weight`, String(s.weight)],
      ]),
    ],
    ["Spacing: the base unit and the steps the brand uses", [["--space-unit", `${num(k.space.unitPx)}px`], ...k.space.steps.map((s): Decl => [`--space-${s.key}`, `${num(s.px)}px`])]],
    ["Radii", k.radii.map(([key, px]): Decl => [`--radius-${key}`, `${num(px)}px`])],
    ["Motion", [...k.ease.map((e): Decl => [`--ease-${e.key}`, e.value]), ...k.durations.map((d): Decl => [`--duration-${d.key}`, `${num(d.ms)}ms`])]],
    ["Gradients", k.gradients.map((g): Decl => [`--gradient-${g.key}`, g.css])],
  ];
  return all.filter(([, decls]) => decls.length);
}

const lines = (all: Section[]) => all.flatMap(([title, decls], i) => [...(i ? [""] : []), `/* ${title} */`, ...decls.map(([n, v]) => `${n}: ${v};`)]);
const indent = (ls: string[], pad: string) => ls.map((l) => (l ? `${pad}${l}` : "")).join("\n");

/**
 * Only role colors switch, and only on request: data-theme="dark" on <html>. Nothing in a capture says the site follows
 * the system setting, and a dark band with its own light text looks like a second page, so no visitor gets it unasked.
 */
function darkBlocks(k: BrandTokens): string {
  if (k.modes.length < 2) return "";
  const dark = ["color-scheme: dark;", ...k.roles.filter((r) => r.colors[1] !== r.colors[0]).map((r) => `--color-${r.key}: ${r.colors[1].hex.toLowerCase()};`)];
  return `\n\n/* A dark variant of the role colors, only with data-theme="dark" on <html> */\n:root[data-theme="dark"] {\n${indent(dark, "  ")}\n}`;
}

function header(brand: Brand, what: string, use: string[]): string {
  const name = brand.identity.name.replace(/\*\//g, "* /");
  return `/* ${name} ${what}, brand v${brand.version}.\n   Generated by inherit from brand.json: do not edit; correct the brand and this file follows.\n${use.map((u) => `   ${u}`).join("\n")} */\n`;
}

export function tokensCss(brand: Brand): string {
  const k = brandTokens(brand);
  const ex = examples(k);
  const use = ['Use: <link rel="stylesheet" href="tokens.css"> or @import "./tokens.css";', `then var(--color-${ex.ground}), var(--font-${ex.body})${ex.level ? `, var(--text-${ex.level})` : ""}, var(--radius-md).`];
  return `${header(brand, "design tokens as CSS custom properties", use)}:root {\n${indent([`color-scheme: ${k.modes[0]};`, "", ...lines(sections(k))], "  ")}\n}${darkBlocks(k)}\n`;
}

export function tailwindCss(brand: Brand): string {
  const k = brandTokens(brand);
  const ex = examples(k);
  const body = k.fonts.find((f) => f.role === "body") ?? k.fonts[0];
  // Tailwind's own defaults: the page font and what a bare `transition` does become the brand's.
  const defaults: Section = [
    "Tailwind defaults",
    [
      ["--default-font-family", cssStack(body.stack)],
      ...(k.durations[0] ? [["--default-transition-duration", `${num(k.durations[0].ms)}ms`] as Decl] : []),
      ...(k.ease[0] ? [["--default-transition-timing-function", k.ease[0].value] as Decl] : []),
    ],
  ];
  const use = ['Use (Tailwind CSS v4): @import "tailwindcss"; @import "./tailwind.css";', `then bg-${ex.ground} text-${ex.ink} font-${ex.heading}${ex.level ? ` text-${ex.level}` : ""} rounded-md.`];
  return `${header(brand, "theme for Tailwind CSS v4", use)}@theme {\n${indent(lines([...sections(k), defaults]), "  ")}\n}\n\n:root {\n  color-scheme: ${k.modes[0]};\n}${darkBlocks(k)}\n`;
}

// DTCG 2025.10 values: colors as sRGB objects with a hex fallback, sizes and times as a value with a unit.
const srgb = (rgb: Rgb, alpha = 1) => ({ colorSpace: "srgb", components: [rgb.r, rgb.g, rgb.b].map((v) => round(v / 255)), alpha: round(alpha), hex: toHex(rgb) });
const dim = (value: number, unit = "px") => ({ value: round(value), unit });

function bezier(value: string): number[] | null {
  const n = CURVES[value.toLowerCase()] ?? value.match(/^cubic-bezier\(([^)]*)\)$/i)?.[1].split(",").map(Number);
  return n?.length === 4 && n.every(Number.isFinite) && n[0] >= 0 && n[0] <= 1 && n[2] >= 0 && n[2] <= 1 ? n : null;
}

/** Letter spacing as a DTCG dimension, which knows only px and rem: em becomes px of the level's size. */
function trackingDim(v: string | null, sizePx: number) {
  const m = v?.match(/^(-?\d*\.?\d+)(px|em|rem)?$/);
  if (!m) return dim(0); // "normal", or nothing usable
  const n = Number(m[1]);
  return m[2] === "rem" ? dim(n, "rem") : dim(m[2] === "em" ? n * sizePx : n);
}

/** "a(b, c), d" -> ["a(b, c)", "d"]. */
function splitTop(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "(") depth++;
    else if (s[i] === ")") depth--;
    else if (s[i] === "," && depth === 0) {
      out.push(s.slice(start, i).trim());
      start = i + 1;
    }
  }
  out.push(s.slice(start).trim());
  return out;
}

/** A stop color with its alpha: hex with 3, 6 or 8 digits, rgb()/rgba() in either syntax, transparent, white, black. */
function stopColor(s: string): { rgb: Rgb; alpha: number } | null {
  const v = ({ white: "#ffffff", black: "#000000" } as Record<string, string>)[s.toLowerCase()] ?? s.toLowerCase();
  if (v === "transparent") return { rgb: { r: 0, g: 0, b: 0 }, alpha: 0 };
  const hex = v.match(/^#(?:[0-9a-f]{3}|[0-9a-f]{6}|([0-9a-f]{6})([0-9a-f]{2}))$/);
  if (hex) return { rgb: parseColor(hex[1] ? `#${hex[1]}` : v)!, alpha: hex[2] ? parseInt(hex[2], 16) / 255 : 1 };
  const fn = v.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+)(%?))?\s*\)$/);
  return fn ? { rgb: { r: Number(fn[1]), g: Number(fn[2]), b: Number(fn[3]) }, alpha: fn[4] ? Number(fn[4]) / (fn[5] ? 100 : 1) : 1 } : null;
}

/** DTCG gradients are stops only: these are the base layer's (the last one); angle and layers above stay in the CSS. */
function gradientStops(css: string) {
  const inner = (splitTop(css).at(-1) ?? "").match(/^(?:repeating-)?(?:linear|radial|conic)-gradient\((.*)\)$/is)?.[1];
  if (!inner) return null;
  const stops: { color: { rgb: Rgb; alpha: number }; position: number | null }[] = [];
  for (const [i, arg] of splitTop(inner).entries()) {
    const m = arg.match(/^(#[0-9a-f]+|rgba?\([^)]*\)|[a-z]+)(?:\s+(-?[\d.]+)%)?/i);
    const color = m ? stopColor(m[1]) : null;
    if (m && color) stops.push({ color, position: m[2] === undefined ? null : Number(m[2]) / 100 });
    // Only the first argument may be a direction or shape; skipping a stop that does not parse would change the gradient.
    else if (i > 0 || !/^(?:to\s|from\s|at\s|in\s|circle|ellipse|closest-|farthest-|[-+.\d])/i.test(arg)) return null;
  }
  if (stops.length < 2) return null;
  // As CSS does: the first stop sits at 0, the last at 1, the ones between spread evenly.
  stops[0].position ??= 0;
  stops[stops.length - 1].position ??= 1;
  for (let i = 1; i < stops.length - 1; i++) {
    if (stops[i].position !== null) continue;
    let j = i;
    while (stops[j].position === null) j++;
    const from = stops[i - 1].position!;
    const to = stops[j].position!;
    for (let n = i; n < j; n++) stops[n].position = from + ((to - from) * (n - i + 1)) / (j - i + 1);
  }
  return stops.map((s) => ({ color: srgb(s.color.rgb, s.color.alpha), position: round(Math.min(1, Math.max(0, s.position!))) }));
}

export function tokensJson(brand: Brand): string {
  const k = brandTokens(brand);
  const named = new Map(k.palette.map((p) => [p.color, p.key]));
  // Role tokens point at the named color, as DTCG references do, so each value lives in one place.
  const value = (c: Color) => (named.has(c) ? `{color.${named.get(c)}}` : srgb(parseColor(c.hex)!));
  const group = (type: string, entries: Entry[]) => (entries.length ? { $type: type, ...Object.fromEntries(entries) } : undefined);
  const tokens = {
    $description: `${brand.identity.name} design tokens, brand v${brand.version}. Generated by inherit from brand.json: do not edit; correct the brand and this file follows.`,
    color: group("color", [
      ...k.roles.map((r): Entry => {
        const [light, dark] = r.colors;
        return [r.key, { $value: value(light), $description: light.usage, ...(dark && dark !== light ? { $extensions: { inherit: { modes: { light: value(light), dark: value(dark) } } } } : {}) }];
      }),
      ...k.palette.map((p): Entry => [p.key, { $value: srgb(parseColor(p.color.hex)!), $description: p.color.usage }]),
    ]),
    font: group("fontFamily", k.fonts.map((f): Entry => [f.key, { $value: f.stack }])),
    text: group("typography", k.text.map((s): Entry => [s.key, { $value: { fontFamily: `{font.${s.font}}`, fontSize: dim(s.sizePx), fontWeight: s.weight, letterSpacing: trackingDim(s.tracking, s.sizePx), lineHeight: s.lineHeight } }])),
    space: group("dimension", [["unit", { $value: dim(k.space.unitPx), $description: "The base unit of the grid." }], ...k.space.steps.map((s): Entry => [s.key, { $value: dim(s.px) }])]),
    radius: group("dimension", k.radii.map(([key, px]): Entry => [key, { $value: dim(px) }])),
    ease: group("cubicBezier", k.ease.flatMap((e): Entry[] => {
      const b = bezier(e.value);
      return b ? [[e.key, { $value: b }]] : [];
    })),
    duration: group("duration", k.durations.map((d): Entry => [d.key, { $value: dim(d.ms, "ms") }])),
    gradient: group("gradient", k.gradients.flatMap((g): Entry[] => {
      const stops = gradientStops(g.css);
      return stops ? [[g.key, { $value: stops, $description: g.usage, $extensions: { inherit: { css: g.css } } }]] : [];
    })),
  };
  return `${JSON.stringify(tokens, null, 2)}\n`;
}
