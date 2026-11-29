// Raw signals from a website -> a validated brand system (version 1.0).
import { BrandSchema, isSafeGradient } from "./schema.ts";
import type { Brand } from "./schema.ts";
import type { PageSignals } from "../extract/page-signals.ts";
import type { Mention, Page } from "../extract/tavily.ts";
import { deltaE, parseColor } from "../check/color.ts";
import { generate, imagePart, parseJson } from "../gemini.ts";
import type { GeminiResult } from "../gemini.ts";
import { ADDED, insideText } from "../inside.ts";
import type { Inside } from "../inside.ts";

export type AnalyzeInput = {
  url: string;
  signals: PageSignals;
  screenshot: Buffer;
  fullPage?: Buffer;
  pages: Page[];
  mentions: Mention[];
  inside?: Inside | null;
};

export type AnalyzeResult = { brand: Brand; calls: GeminiResult[] };

export const DEFAULT_BRAND_MODEL = "gemini-4-neon";

const SYSTEM = `You are a senior brand designer and design-systems engineer.
You turn a live website into a precise brand system that AI agents can follow to produce work that unmistakably belongs to the company.
Be faithful to evidence: prefer measured values over impressions, never invent colors or fonts that were not measured or are not clearly visible, and lower the confidence when you infer.
Separate intentional brand decisions from drift: near-duplicate values, one-off colors and inconsistent radii are usually drift.
The palette in tokens.colors holds only intentional colors. A color you report as drift in the audit must not appear in the palette.
When the company's own internal sources are given, they are the brand as it is meant to be: they win over the public website wherever the two disagree (the website is often older). Take colors, fonts, gradients, materials, voice and rules from them, cite them, and report in the audit where the live website drifts from them.
Write everything in English, except quoted examples, which stay in the site's language.`;

const OUTPUT_SPEC = `Return one JSON object, nothing else, with exactly this shape:
{
  "identity": { "name": string, "oneLine": string (max 15 words), "audience": string },
  "tokens": {
    "colors": [ { "hex": "#rrggbb", "name": string (1-2 evocative words), "role": "primary"|"secondary"|"accent"|"background"|"surface"|"text"|"muted"|"border"|"success"|"warning"|"danger", "usage": string, "source": "site"|"inside" } ]  (4 to 8 colors, only measured, clearly visible or named in the internal sources; source says where the color comes from),
    "typography": {
      "families": [ { "name": string (exact family as measured), "role": "display"|"heading"|"body"|"mono", "fallback": string } ],
      "scale": [ { "name": "display"|"h1"|"h2"|"h3"|"body"|"small"|"caption", "sizePx": number, "weight": number (100-900), "lineHeight": number (unitless ratio), "letterSpacing": string } ]
    },
    "spacing": { "basePx": number, "scale": number[] },
    "radii": { "smallPx": number, "mediumPx": number, "largePx": number, "pill": boolean },
    "gradients": [ { "name": string, "css": a CSS linear-gradient(...) or radial-gradient(...) value with hex or rgb colors only, "usage": string } ]  (0 to 3; only gradients measured in the CSS or named in the internal sources),
    "material": { "glass": boolean (frosted or liquid glass surfaces are part of the brand), "grain": boolean (film grain or noise on surfaces is part of the brand) },
    "motion": { "easing": [ { "name": string, "value": string (CSS timing function) } ], "durationsMs": [ { "name": string, "ms": number } ], "principle": string (one sentence on how things move) }
  },
  "logoOnBackground": "light"|"dark"|"any",
  "imagery": string[] (2-4 rules about photography, illustration and graphic style),
  "voice": { "traits": string[] (3-5 adjectives), "do": string[] (3-5), "dont": string[] (3-5), "examples": string[] (2-4 sentences quoted verbatim from the site texts) },
  "rules": [ { "area": "color"|"typography"|"layout"|"motion"|"voice"|"imagery"|"logo"|"general", "text": string (one precise, checkable instruction for an agent, with concrete values), "confidence": number (0-1) } ] (8 to 14 rules),
  "audit": [ { "kind": "intentional"|"drift"|"conflict", "area": same values as rules.area, "finding": string, "evidence": string (cite measured values), "suggestion": string } ] (3 to 6 findings, use the color clusters for drift)
}`;

export async function analyzeBrand(input: AnalyzeInput, model = DEFAULT_BRAND_MODEL): Promise<AnalyzeResult> {
  const host = new URL(input.url).hostname.replace(/^www\./, "");
  const prompt = buildPrompt(input, host);
  const parts = [
    { text: prompt },
    imagePart(input.screenshot),
    ...(input.fullPage ? [{ text: "Full page, top 5000px:" }, imagePart(input.fullPage)] : []),
    ...(input.inside?.images ?? []).flatMap((img) => [{ text: `Internal image inside:${img.name}${img.added ? ` (${ADDED})` : ""}:` }, { inlineData: { mimeType: img.mimeType, data: img.data } }]),
  ];
  const calls: GeminiResult[] = [];

  let answer = await generate({ model, system: SYSTEM, parts, json: true });
  calls.push(answer);
  let result = toBrand(answer.text, input, host);
  if (!result.ok) {
    // One repair attempt with the validation errors.
    answer = await generate({
      model,
      system: SYSTEM,
      json: true,
      parts: [
        ...parts,
        { text: `Your previous answer failed validation:\n${result.error}\n\nPrevious answer:\n${answer.text}\n\nReturn the corrected JSON only.` },
      ],
    });
    calls.push(answer);
    result = toBrand(answer.text, input, host);
    if (!result.ok) throw new Error(`Brand JSON invalid after retry: ${result.error}`);
  }
  return { brand: result.brand, calls };
}

function buildPrompt(input: AnalyzeInput, host: string): string {
  const s = input.signals;
  const measured = {
    title: s.title,
    description: s.description,
    themeColor: s.themeColor,
    colors: s.colors,
    fonts: s.fonts,
    fontSizes: s.fontSizes,
    radii: s.radii,
    shadows: s.shadows,
    motion: s.motion,
    buttons: s.buttons,
    links: s.links,
    cssVariables: Object.fromEntries(Object.entries(s.cssVariables).slice(0, 120)),
  };
  const pages = input.pages.map((p) => `### ${p.url}\n${p.text}`).join("\n\n").slice(0, 40_000);
  const mentions = input.mentions.map((m) => `- ${m.title} (${m.url}): ${m.snippet}`).join("\n");
  return `Website: ${input.url} (${host})

The screenshot shows the page above the fold at 1440x900. Weights are shares of visible area (backgrounds) or of text length (text colors, fonts).

## Measured styles
${JSON.stringify(measured)}

## Color clusters (measured colors within a small perceptual distance, by weight)
${colorClusters(s).join("\n") || "none"}

## Site texts
${pages || "none"}

## What others write about the company
${mentions || "none"}

## Internal sources (the company's own files; they win over the website)
${insideText(input.inside ?? null)}

${OUTPUT_SPEC}`;
}

/** Group measured colors that look almost the same; these are drift candidates for the audit. */
export function colorClusters(s: PageSignals, threshold = 8): string[] {
  const weights = new Map<string, number>();
  for (const [kind, list] of Object.entries(s.colors)) {
    for (const c of list) {
      if (c.value.length !== 7) continue; // skip translucent colors
      weights.set(c.value, (weights.get(c.value) ?? 0) + c.weight);
      void kind;
    }
  }
  const colors = [...weights.entries()].sort((a, b) => b[1] - a[1]);
  const clusters: { members: [string, number][] }[] = [];
  for (const [hex, weight] of colors) {
    const rgb = parseColor(hex)!;
    const home = clusters.find((c) => deltaE(parseColor(c.members[0][0])!, rgb) < threshold);
    if (home) home.members.push([hex, weight]);
    else clusters.push({ members: [[hex, weight]] });
  }
  return clusters
    .filter((c) => c.members.length > 1)
    .map((c) => c.members.map(([h, w]) => `${h} (${w.toFixed(3)})`).join(", "));
}

type Draft = {
  identity?: { name?: string; oneLine?: string; audience?: string };
  tokens?: unknown;
  logoOnBackground?: "light" | "dark" | "any";
  imagery?: string[];
  voice?: unknown;
  rules?: { area: string; text: string; confidence: number }[];
  audit?: unknown;
};

function toBrand(text: string, input: AnalyzeInput, host: string): { ok: true; brand: Brand } | { ok: false; error: string } {
  let draft: Draft;
  try {
    draft = parseJson(text) as Draft;
  } catch (e) {
    return { ok: false, error: `Not valid JSON: ${(e as Error).message}` };
  }
  const logos = input.signals.logoCandidates.slice(0, 2).map((l) => ({
    kind: l.kind,
    ...(l.src ? { src: l.src } : {}),
    ...(l.svg ? { svg: l.svg } : {}),
    onBackground: draft.logoOnBackground ?? "any",
  }));
  const candidate = {
    identity: {
      slug: host.split(".")[0].toLowerCase().replace(/[^a-z0-9-]/g, "-"),
      name: draft.identity?.name,
      oneLine: draft.identity?.oneLine,
      audience: draft.identity?.audience,
      sourceUrl: input.url,
      extends: null,
    },
    tokens: safeTokens(draft.tokens),
    assets: { logos, mascot: null, imagery: draft.imagery ?? [] },
    voice: draft.voice,
    rules: (draft.rules ?? []).map((r, i) => ({ ...r, id: `r${i + 1}`, source: "extracted", sinceVersion: "1.0" })),
    examples: [],
    audit: draft.audit ?? [],
    version: "1.0",
    parentVersion: null,
    createdAt: new Date().toISOString(),
  };
  const parsed = BrandSchema.safeParse(candidate);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues.slice(0, 12).map((i) => `${i.path.join(".")}: ${i.message}`).join("\n") };
  }
  return { ok: true, brand: parsed.data };
}

/** Gradients the model returns are rendered as CSS: anything that is not a plain gradient is dropped. */
function safeTokens(tokens: unknown): unknown {
  if (!tokens || typeof tokens !== "object") return tokens;
  const t = tokens as { gradients?: { css?: unknown }[] };
  return { ...t, gradients: (t.gradients ?? []).filter((g) => typeof g?.css === "string" && isSafeGradient(g.css)).slice(0, 3) };
}
