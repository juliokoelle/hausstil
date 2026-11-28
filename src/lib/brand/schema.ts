// The brand system: one JSON document per version. See docs/design.md, section 7.
import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "6-digit hex color");

export const ColorRole = z.enum([
  "primary", "secondary", "accent", "background", "surface", "text", "muted", "border", "success", "warning", "danger",
]);

export const RuleArea = z.enum(["color", "typography", "layout", "motion", "voice", "imagery", "logo", "general"]);
export const RuleSource = z.enum(["extracted", "chosen", "corrected"]);

export const BrandSchema = z.object({
  identity: z.object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string().min(1),
    oneLine: z.string(),
    audience: z.string(),
    sourceUrl: z.string().url(),
    extends: z.string().nullable().default(null),
  }),
  tokens: z.object({
    colors: z.array(z.object({ hex, name: z.string(), role: ColorRole, usage: z.string(), source: z.enum(["site", "inside"]).optional() })).min(1),
    typography: z.object({
      families: z.array(z.object({
        name: z.string(),
        role: z.enum(["display", "heading", "body", "mono"]),
        fallback: z.string(),
      })).min(1),
      scale: z.array(z.object({
        name: z.enum(["display", "h1", "h2", "h3", "body", "small", "caption"]),
        sizePx: z.number().positive(),
        weight: z.number().int().min(100).max(900),
        lineHeight: z.number().positive(),
        letterSpacing: z.string().default("0"),
      })),
    }),
    spacing: z.object({ basePx: z.number().positive(), scale: z.array(z.number().nonnegative()) }),
    radii: z.object({ smallPx: z.number().nonnegative(), mediumPx: z.number().nonnegative(), largePx: z.number().nonnegative(), pill: z.boolean() }),
    // The signature beyond flat color: gradients (CSS, colors only) and the material they sit in.
    gradients: z.array(z.object({ name: z.string(), css: z.string(), usage: z.string() })).default([]),
    material: z.object({ glass: z.boolean(), grain: z.boolean() }).default({ glass: false, grain: false }),
    motion: z.object({
      easing: z.array(z.object({ name: z.string(), value: z.string() })),
      durationsMs: z.array(z.object({ name: z.string(), ms: z.number().nonnegative() })),
      principle: z.string(),
    }),
  }),
  assets: z.object({
    logos: z.array(z.object({
      kind: z.enum(["img", "svg"]),
      src: z.string().optional(),
      svg: z.string().optional(),
      onBackground: z.enum(["light", "dark", "any"]),
    })),
    mascot: z.object({
      name: z.string(),
      personality: z.string(),
      images: z.array(z.object({ expression: z.string(), path: z.string() })),
    }).nullable().default(null),
    imagery: z.array(z.string()),
  }),
  voice: z.object({
    traits: z.array(z.string()).min(1),
    do: z.array(z.string()),
    dont: z.array(z.string()),
    examples: z.array(z.string()),
  }),
  rules: z.array(z.object({
    id: z.string(),
    area: RuleArea,
    text: z.string(),
    source: RuleSource,
    confidence: z.number().min(0).max(1),
    sinceVersion: z.string(),
  })),
  examples: z.array(z.object({ title: z.string(), description: z.string(), path: z.string().optional() })),
  audit: z.array(z.object({
    kind: z.enum(["intentional", "drift", "conflict"]),
    area: RuleArea,
    finding: z.string(),
    evidence: z.string(),
    suggestion: z.string(),
  })),
  // The taste fingerprint: what a person chose on each axis (tone, density, shape, color).
  taste: z.array(z.object({ axis: z.string(), choice: z.string(), label: z.string(), rule: z.string().optional() })).default([]),
  version: z.string().regex(/^\d+\.\d+$/),
  parentVersion: z.string().nullable(),
  createdAt: z.string(),
});

export type Brand = z.infer<typeof BrandSchema>;

export function bumpVersion(version: string): string {
  const [major, minor] = version.split(".").map(Number);
  return `${major}.${minor + 1}`;
}

/** A gradient is rendered as a CSS value, so only gradient functions with colors and stops pass. */
export function isSafeGradient(css: string): boolean {
  if (css.length > 600 || /url\(|expression|[;{}<>\\]|@/i.test(css)) return false;
  return /^\s*(repeating-)?(linear|radial|conic)-gradient\(/i.test(css);
}
