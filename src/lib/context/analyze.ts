// Pages and outside sources -> company context where every fact cites a source we actually read.
import { CompanyContextSchema } from "./schema.ts";
import type { CompanyContext } from "./schema.ts";
import type { Mention, Page } from "../extract/tavily.ts";
import { generate, parseJson } from "../gemini.ts";
import { ADDED } from "../inside.ts";
import type { Inside } from "../inside.ts";
import type { GeminiResult } from "../gemini.ts";

export const DEFAULT_CONTEXT_MODEL = "gemini-4-neon";

const SYSTEM = `You are a research analyst building a company's context repository: the one place AI agents read before they act for the company.
Use only the sources given. Every fact must cite the exact URL it comes from, copied from the source list.
Prefer the company's own words for what it does and offers; use outside sources for how others see it.
Never guess numbers, names or dates. If the sources do not say it, use null or leave the list empty and add an open question instead.
Write in English.`;

const OUTPUT_SPEC = `Return one JSON object, nothing else. A Fact is { "text": string, "source": url, "confidence": number 0-1 }.
{
  "overview": { "whatTheyDo": Fact, "category": Fact, "mission": Fact|null, "founded": Fact|null, "headquarters": Fact|null, "stage": Fact|null (funding stage or size) },
  "products": [ { "name": string, "description": string, "features": string[], "source": url } ],
  "pricing": { "model": Fact|null, "plans": [ { "name": string, "price": string (as written), "includes": string, "source": url } ] },
  "customers": { "idealCustomer": Fact, "named": [ { "name": string, "detail": string, "source": url } ], "proofPoints": Fact[] (numbers, certifications, results) },
  "positioning": { "differentiators": Fact[], "competitors": [ { "name": string, "detail": string (how they differ), "source": url } ], "outsideView": Fact[] (how press, reviews and others describe the company) },
  "people": [ { "name": string, "role": string, "source": url } ] (only people named publicly in the sources),
  "messaging": { "pillars": [ { "title": string, "message": string, "source": url } ] (3-5), "wordsTheyUse": string[] (8-15 characteristic words or phrases), "wordsTheyAvoid": string[] (5-10, inferred from tone, e.g. hype words they never use), "claims": Fact[] },
  "openQuestions": string[] (what an agent would need to know that the public sources do not answer)
}`;

export type CompanyResult = { context: CompanyContext; calls: GeminiResult[]; dropped: number };

export async function analyzeCompany(
  input: { url: string; pages: Page[]; outside: Mention[]; inside?: Inside | null },
  model = DEFAULT_CONTEXT_MODEL,
): Promise<CompanyResult> {
  const insideDocs = (input.inside?.docs ?? []).map((d) => ({ url: `inside:${d.name}`, text: d.text, added: d.added }));
  const allowed = new Set([...input.pages.map((p) => p.url), ...input.outside.map((m) => m.url), ...insideDocs.map((d) => d.url)]);
  const sources = [
    ...insideDocs.map((d) => `### SOURCE ${d.url} (the company's own internal file${d.added ? `, ${ADDED}` : ""})\n${d.text}`),
    ...input.pages.map((p) => `### SOURCE ${p.url} (company website)\n${p.text}`),
    ...input.outside.map((m) => `### SOURCE ${m.url} (outside: ${m.title})\n${m.snippet}`),
  ].join("\n\n").slice(0, 120_000);
  const parts = [{ text: `Company website: ${input.url}\n\n## Sources\n${sources}\n\n${OUTPUT_SPEC}` }];
  const calls: GeminiResult[] = [];

  let answer = await generate({ model, system: SYSTEM, parts, json: true, temperature: 0.2 });
  calls.push(answer);
  let parsed = validate(answer.text);
  if (!parsed.ok) {
    answer = await generate({
      model,
      system: SYSTEM,
      json: true,
      temperature: 0.2,
      parts: [...parts, { text: `Your previous answer failed validation:\n${parsed.error}\n\nPrevious answer:\n${answer.text}\n\nReturn the corrected JSON only.` }],
    });
    calls.push(answer);
    parsed = validate(answer.text);
    if (!parsed.ok) throw new Error(`Company context invalid after retry: ${parsed.error}`);
  }
  const { context, dropped } = keepCitedOnly(parsed.context, allowed);
  return { context, calls, dropped };
}

function validate(text: string): { ok: true; context: CompanyContext } | { ok: false; error: string } {
  let raw: unknown;
  try {
    raw = parseJson(text);
  } catch (e) {
    return { ok: false, error: `Not valid JSON: ${(e as Error).message}` };
  }
  const result = CompanyContextSchema.safeParse(raw);
  if (!result.success) return { ok: false, error: result.error.issues.slice(0, 12).map((i) => `${i.path.join(".")}: ${i.message}`).join("\n") };
  return { ok: true, context: result.data };
}

/** Drop every fact whose source is not one we actually read. Required facts fall back to low confidence. */
export function keepCitedOnly(ctx: CompanyContext, allowed: Set<string>): { context: CompanyContext; dropped: number } {
  let dropped = 0;
  const ok = (url: string) => allowed.has(url) || allowed.has(url.replace(/\/$/, "")) || allowed.has(`${url}/`);
  const list = <T extends { source: string }>(items: T[]) => items.filter((i) => (ok(i.source) ? true : (dropped++, false)));
  const opt = <T extends { source: string }>(item: T | null) => (item && !ok(item.source) ? (dropped++, null) : item);
  const req = <T extends { source: string; confidence: number }>(item: T) => (ok(item.source) ? item : (dropped++, { ...item, confidence: Math.min(item.confidence, 0.2) }));
  const context: CompanyContext = {
    overview: {
      whatTheyDo: req(ctx.overview.whatTheyDo),
      category: req(ctx.overview.category),
      mission: opt(ctx.overview.mission),
      founded: opt(ctx.overview.founded),
      headquarters: opt(ctx.overview.headquarters),
      stage: opt(ctx.overview.stage),
    },
    products: list(ctx.products),
    pricing: { model: opt(ctx.pricing.model), plans: list(ctx.pricing.plans) },
    customers: { idealCustomer: req(ctx.customers.idealCustomer), named: list(ctx.customers.named), proofPoints: list(ctx.customers.proofPoints) },
    positioning: { differentiators: list(ctx.positioning.differentiators), competitors: list(ctx.positioning.competitors), outsideView: list(ctx.positioning.outsideView) },
    people: list(ctx.people),
    messaging: { ...ctx.messaging, pillars: list(ctx.messaging.pillars), claims: list(ctx.messaging.claims) },
    openQuestions: ctx.openQuestions,
  };
  return { context, dropped };
}
