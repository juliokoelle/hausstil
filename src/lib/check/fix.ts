// The inspector: check a draft, rewrite it on-brand, check it again. Before and after, with scores, and the
// decision: on-brand, fixed automatically, or a person decides.
import { z } from "zod";
import type { Brand } from "../brand/schema.ts";
import { generate, parseJson } from "../gemini.ts";
import { parseColor, deltaE } from "./color.ts";
import { decide } from "./decide.ts";
import type { Decision } from "./decide.ts";
import { checkDeterministic, stylesFromMarkup } from "./deterministic.ts";
import { checkOutput } from "./judge.ts";
import type { CheckResult } from "./judge.ts";

export type Draft = { text?: string; markup?: string };
export type Inspection = { before: CheckResult; after: CheckResult | null; fixed: Draft | null; changes: string[]; decision: Decision };

const FixSchema = z.object({ text: z.string().optional(), markup: z.string().optional(), changes: z.array(z.string()) });

export async function inspect(brand: Brand, draft: Draft, opts: { fix: boolean }): Promise<Inspection> {
  const before = await checkOutput(brand, draft);
  if (!opts.fix || before.verdict === "on-brand") return { before, after: null, fixed: null, changes: [], decision: decide(before, null) };
  try {
    const { fixed, changes } = await fixOutput(brand, draft, before);
    const after = await checkOutput(brand, fixed);
    return { before, after, fixed, changes, decision: decide(before, after) };
  } catch (e) {
    // A person decides this draft whatever the rewrite does, so a rewrite that fails must not lose that decision.
    if (before.verdict === "needs a human") return { before, after: null, fixed: null, changes: [], decision: decide(before, null) };
    throw e;
  }
}

export async function fixOutput(brand: Brand, draft: Draft, before: CheckResult, model = "gemini-4-hydrogen"): Promise<{ fixed: Draft; changes: string[] }> {
  const t = brand.tokens;
  const call = await generate({
    model,
    json: true,
    temperature: 0.3,
    system: `You rewrite a draft so it follows a company's brand exactly. Keep its purpose, structure and facts; change only what breaks the brand. Use only the palette hex values and brand fonts given. Never add scripts, event handlers, forms, external URLs or images.`,
    parts: [{
      text: `Brand ${brand.identity.name}: ${brand.identity.oneLine}
Palette: ${t.colors.map((c) => `${c.name} ${c.hex} (${c.role}: ${c.usage})`).join("; ")}
Fonts: ${t.typography.families.map((f) => `${f.name} (${f.role})`).join("; ")}
Radii: ${t.radii.smallPx}/${t.radii.mediumPx}/${t.radii.largePx}px
Voice: ${JSON.stringify(brand.voice)}
Rules:
${brand.rules.map((r) => `- ${r.text}`).join("\n")}

What the check found:
${before.summary}
${draft.text ? `\nDraft text:\n${draft.text}\n` : ""}${draft.markup ? `\nDraft markup:\n${draft.markup}\n` : ""}
Return JSON only: { ${draft.text ? `"text": the rewritten text, ` : ""}${draft.markup ? `"markup": the rewritten markup, ` : ""}"changes": [ short sentences: what you changed and why ] }`,
    }],
  });
  const parsed = FixSchema.parse(parseJson(call.text));
  const fixed: Draft = {};
  if (draft.text) fixed.text = parsed.text?.trim() || draft.text;
  if (draft.markup) fixed.markup = withFallbacks(brand, snapColors(brand, stripActive(parsed.markup?.trim() || draft.markup)));
  return { fixed, changes: parsed.changes };
}

/** Exact safety net: any color the checker still flags becomes its nearest palette color. */
export function snapColors(brand: Brand, markup: string): string {
  const flagged = checkDeterministic(brand, stylesFromMarkup(markup)).findings.filter((f) => f.area === "color").map((f) => f.evidence);
  const palette = brand.tokens.colors.map((c) => ({ hex: c.hex, rgb: parseColor(c.hex)! })).filter((p) => p.rgb);
  let out = markup;
  for (const raw of new Set(flagged)) {
    const rgb = parseColor(raw);
    if (!rgb || !palette.length) continue;
    const nearest = palette.map((p) => ({ hex: p.hex, d: deltaE(rgb, p.rgb) })).sort((a, b) => a.d - b.d)[0];
    out = out.split(raw).join(nearest.hex).split(raw.toUpperCase()).join(nearest.hex);
  }
  return out;
}

/** A brand font without a fallback renders as Times wherever it is missing; add the brand's own fallback. */
export function withFallbacks(brand: Brand, markup: string): string {
  return markup.replace(/font-family\s*:\s*([^;"<>]+)/gi, (whole, value: string) => {
    if (value.includes(",")) return whole;
    const name = value.replace(/['"]/g, "").trim().toLowerCase();
    const family = brand.tokens.typography.families.find((f) => f.name.replace(/['"]/g, "").trim().toLowerCase() === name);
    return `font-family:${value.trim()}, ${family?.fallback ?? "system-ui, sans-serif"}`;
  });
}

/** Drafts are shown and handed to agents; nothing in them may run. */
export function stripActive(markup: string): string {
  return markup
    .replace(/<\s*(script|iframe|object|embed|form|link|meta)\b[\s\S]*?(<\s*\/\s*\1\s*>|\/?>)/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src|action)\s*=\s*("|')\s*javascript:[^"']*\2/gi, "");
}
