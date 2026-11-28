// A small fictional brand for tests and UI work before the extraction pipeline runs.
import type { Brand } from "./schema.ts";

export const sampleBrand: Brand = {
  identity: {
    slug: "lumen-coffee",
    name: "Lumen Coffee",
    oneLine: "Small-batch coffee for people who start early.",
    audience: "Commuters and remote workers in European cities",
    sourceUrl: "https://example.com/",
    extends: null,
  },
  tokens: {
    colors: [
      { hex: "#1b1a17", name: "Roast", role: "text", usage: "Body text and headlines" },
      { hex: "#f6f1e9", name: "Oat", role: "background", usage: "Page background" },
      { hex: "#c8553d", name: "Ember", role: "primary", usage: "Calls to action, one per screen" },
      { hex: "#7a8b6f", name: "Sage", role: "secondary", usage: "Tags and illustrations" },
    ],
    typography: {
      families: [
        { name: "Fraunces", role: "heading", fallback: "Georgia, serif" },
        { name: "Inter", role: "body", fallback: "system-ui, sans-serif" },
      ],
      scale: [
        { name: "h1", sizePx: 56, weight: 600, lineHeight: 1.05, letterSpacing: "-0.02em" },
        { name: "body", sizePx: 17, weight: 400, lineHeight: 1.55, letterSpacing: "0" },
      ],
    },
    spacing: { basePx: 8, scale: [4, 8, 16, 24, 40, 64] },
    radii: { smallPx: 6, mediumPx: 12, largePx: 24, pill: true },
    gradients: [],
    material: { glass: false, grain: false },
    motion: {
      easing: [{ name: "settle", value: "cubic-bezier(0.22, 1, 0.36, 1)" }],
      durationsMs: [{ name: "fast", ms: 160 }, { name: "calm", ms: 320 }],
      principle: "Things settle into place, nothing bounces.",
    },
  },
  assets: { logos: [], mascot: null, imagery: ["Warm daylight, real hands, no stock smiles"] },
  voice: {
    traits: ["warm", "plain", "early-morning calm"],
    do: ["Short sentences", "Talk about the coffee, not about us"],
    dont: ["Exclamation marks", "Hustle language"],
    examples: ["Your first cup, ready before the city is."],
  },
  rules: [
    { id: "r1", area: "color", text: "Ember is the only call-to-action color, at most once per screen.", source: "extracted", confidence: 0.8, sinceVersion: "1.0" },
  ],
  examples: [],
  audit: [],
  taste: [],
  version: "1.0",
  parentVersion: null,
  createdAt: "2026-11-28T15:00:00.000Z",
};
