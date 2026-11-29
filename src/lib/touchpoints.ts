// Touchpoints: the brand at work. A landing hero, a social post and an email header, laid out
// from the tokens (so color corrections show at once) with copy in the brand's voice, checked.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import type { Brand } from "./brand/schema.ts";
import type { CompanyContext } from "./context/schema.ts";
import { generate, parseJson } from "./gemini.ts";
import { checkOutput } from "./check/judge.ts";
import { within } from "./paths.ts";

const CopySchema = z.object({
  hero: z.object({ eyebrow: z.string(), headline: z.string(), sub: z.string(), cta: z.string() }),
  social: z.object({ headline: z.string(), body: z.string(), tag: z.string() }),
  email: z.object({ subject: z.string(), preheader: z.string(), headline: z.string(), body: z.string(), cta: z.string() }),
});
export type TouchpointCopy = z.infer<typeof CopySchema>;
export type Touchpoints = TouchpointCopy & {
  key: string;
  version: string;
  check: { verdict: string; fit: number | null; summary: string };
};

/** Copy depends on voice, rules and taste only; colors and type render live from the tokens. */
export function copyKey(brand: Brand): string {
  return createHash("sha256").update(JSON.stringify([brand.identity.name, brand.voice, brand.rules.map((r) => r.text), brand.taste])).digest("hex").slice(0, 16);
}

export async function writeTouchpoints(brand: Brand, company: CompanyContext, model = "gemini-4-hydrogen"): Promise<Touchpoints> {
  const brief = `Company ${brand.identity.name}: ${brand.identity.oneLine}
What they do: ${company.overview.whatTheyDo.text}
Audience: ${brand.identity.audience}
Voice: ${JSON.stringify(brand.voice)}
Taste: ${brand.taste.map((t) => `${t.axis} ${t.label}`).join(", ") || "not calibrated"}
Rules:
${brand.rules.map((r) => `- ${r.text}`).join("\n")}

Write three touchpoints:
- hero: a landing page hero. eyebrow max 4 words, headline max 8 words, sub max 22 words, cta max 3 words.
- social: a square social post. headline max 9 words, body max 24 words, tag: one short label.
- email: a newsletter header. subject max 8 words, preheader max 12 words, headline max 8 words, body max 30 words, cta max 3 words.
Return JSON only: { "hero": { "eyebrow", "headline", "sub", "cta" }, "social": { "headline", "body", "tag" }, "email": { "subject", "preheader", "headline", "body", "cta" } }`;
  const system = `You write marketing copy for a company in its own voice. Use only true facts from the brief. Follow every rule. Write in English.`;

  let copy = CopySchema.parse(parseJson((await generate({ model, system, json: true, temperature: 0.5, parts: [{ text: brief }] })).text));
  let check = await checkOutput(brand, { text: flatten(copy) }).catch(() => null);
  // One round of self-correction: the checker's findings go back to the writer, who owns this copy, so even a claim a person would decide is rewritten.
  if (check && check.verdict !== "on-brand") {
    const retry = await generate({ model, system, json: true, temperature: 0.3, parts: [{ text: `${brief}\n\nA reviewer checked a first version against the brand:\n${check.summary}\n\nFirst version:\n${JSON.stringify(copy)}\n\nRewrite it so every finding is fixed. Same JSON shape.` }] });
    const second = CopySchema.safeParse(safeJson(retry.text));
    if (second.success) {
      const recheck = await checkOutput(brand, { text: flatten(second.data) }).catch(() => null);
      // A rewrite that passes is kept even when it scores lower: the first version did not pass.
      if (recheck && (recheck.verdict === "on-brand" || (recheck.judgment?.score ?? 0) >= (check.judgment?.score ?? 0))) {
        copy = second.data;
        check = recheck;
      }
    }
  }
  return {
    ...copy,
    key: copyKey(brand),
    version: brand.version,
    check: check ? { verdict: check.verdict, fit: check.judgment?.score ?? null, summary: check.summary } : { verdict: "unchecked", fit: null, summary: "" },
  };
}

const FILE = "brand/touchpoints.json";
const inFlight = new Map<string, Promise<Touchpoints>>();

/**
 * Stored touchpoints, rewritten when the voice, rules or taste changed since.
 * `write` may be a check that pays for the rewrite: it is asked only when one really starts (not for a
 * fresh copy, not to join one already running), and when it says no the stored copy stays.
 */
export async function touchpointsFor(dir: string, brand: Brand, company: CompanyContext, opts: { write?: boolean | (() => boolean) } = {}): Promise<Touchpoints> {
  const stored = await readFile(within(dir, FILE), "utf8").then((s) => JSON.parse(s) as Touchpoints).catch(() => null);
  if (stored && stored.key === copyKey(brand)) return stored;
  // Without access nothing new is written: the last stored copy, or nothing.
  const keep = () => {
    if (stored) return stored;
    throw new Error("The touchpoints are written the first time someone with access opens this page.");
  };
  if (opts.write === false) return keep();
  const running = inFlight.get(dir);
  if (running) return running;
  if (typeof opts.write === "function" && !opts.write()) return keep();
  const job = writeTouchpoints(brand, company)
    .then(async (t) => {
      await mkdir(within(dir, "brand"), { recursive: true });
      await writeFile(within(dir, FILE), JSON.stringify(t, null, 2));
      return t;
    })
    .finally(() => inFlight.delete(dir));
  inFlight.set(dir, job);
  return job;
}

function flatten(c: TouchpointCopy): string {
  return [
    `Landing hero: ${c.hero.eyebrow} / ${c.hero.headline} / ${c.hero.sub} / Button: ${c.hero.cta}`,
    `Social post: ${c.social.headline} / ${c.social.body} / ${c.social.tag}`,
    `Email: Subject ${c.email.subject} / ${c.email.preheader} / ${c.email.headline} / ${c.email.body} / Button: ${c.email.cta}`,
  ].join("\n");
}

function safeJson(text: string): unknown {
  try {
    return parseJson(text);
  } catch {
    return null;
  }
}
