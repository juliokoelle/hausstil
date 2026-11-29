// The checker: exact checks for colors, fonts and contrast, plus Gemini's judgment for tone and fit.
// When the judgment is unsure, or a finding is the company's call rather than a rewrite's, the verdict says a person should look.
import { z } from "zod";
import type { Brand } from "../brand/schema.ts";
import { generate, parseJson } from "../gemini.ts";
import { assess, confidenceText } from "./decide.ts";
import { checkDeterministic, stylesFromMarkup } from "./deterministic.ts";
import type { DeterministicResult } from "./deterministic.ts";

const JudgmentSchema = z.object({
  score: z.number().min(0).max(100),
  confidence: z.number().min(0).max(1),
  findings: z.array(z.object({
    area: z.string(),
    issue: z.string(),
    fix: z.string(),
    // A missing or unknown answer counts as rewrite, which is how every finding was treated before.
    settledBy: z.enum(["rewrite", "person"]).catch("rewrite"),
  })),
});
export type Judgment = z.infer<typeof JudgmentSchema>;

export type CheckResult = {
  verdict: "on-brand" | "fix" | "needs a human";
  reason: string; // why this verdict, in one sentence
  exact: DeterministicResult;
  judgment: Judgment | null;
  summary: string;
};

/** The model's judgment, or null when its answer is not one. */
export function readJudgment(text: string): Judgment | null {
  const parsed = JudgmentSchema.safeParse(safeJson(text));
  return parsed.success ? parsed.data : null;
}

export async function checkOutput(brand: Brand, input: { markup?: string; text?: string }, model = "gemini-4-hydrogen"): Promise<CheckResult> {
  const exact = checkDeterministic(brand, stylesFromMarkup(input.markup ?? ""));
  let judgment: Judgment | null = null;
  const content = [input.text, input.markup?.slice(0, 20_000)].filter(Boolean).join("\n\n");
  if (content.trim()) {
    const call = await generate({
      model,
      json: true,
      temperature: 0.1,
      system: `You review work against a company's brand. Judge tone of voice and overall fit, not exact colors or fonts (those are checked separately). Be strict and concrete. Your confidence says how sure you are; when the brand gives too little guidance for this case, say so with low confidence. For each finding, say who can settle it: "rewrite" when rewording or restyling settles it and the work still says and offers what it did; "person" when it needs a decision the brand's voice and rules do not answer yet, such as whether a claim or promise may be made, whether an offer or audience is right for the brand, or whether the piece fits the brand at all. A loud or generic tone, wrong colors or fonts, or copy off the voice is always "rewrite". For a "person" finding, write the fix as the rule you would propose, one sentence an agent can follow in any work.`,
      parts: [{
        text: `Brand ${brand.identity.name}\nVoice: ${JSON.stringify(brand.voice)}\nRules: ${brand.rules.map((r) => `- ${r.text}`).join("\n")}\n\nWork to review:\n${content}\n\nReturn JSON only: { "score": 0-100, "confidence": 0-1, "findings": [ { "area": string, "issue": string, "fix": string, "settledBy": "rewrite" | "person" } ] }`,
      }],
    });
    judgment = readJudgment(call.text);
  }

  const { verdict, reason } = assess(exact, judgment, Boolean(content.trim()));
  const summary = [
    `Verdict: ${verdict}. ${reason}`,
    `Exact checks ${exact.score}/100${exact.findings.length ? `: ${exact.findings.map((f) => f.message).join(" ")}` : "."}`,
    judgment ? `Tone and fit ${judgment.score}/100 (confidence ${confidenceText(judgment.confidence)})${judgment.findings.length ? `: ${judgment.findings.map((f) => `${f.issue} Fix: ${f.fix}`).join(" ")}` : "."}` : "",
  ].filter(Boolean).join(" ");
  return { verdict, reason, exact, judgment, summary };
}

function safeJson(text: string): unknown {
  try {
    return parseJson(text);
  } catch {
    return null;
  }
}
