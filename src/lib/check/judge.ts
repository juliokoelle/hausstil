// The checker: exact checks for colors, fonts and contrast, plus Gemini's judgment for tone and fit.
// When the judgment is unsure, the verdict says a person should look.
import { z } from "zod";
import type { Brand } from "../brand/schema.ts";
import { generate, parseJson } from "../gemini.ts";
import { checkDeterministic, stylesFromMarkup } from "./deterministic.ts";
import type { DeterministicResult } from "./deterministic.ts";

const JudgmentSchema = z.object({
  score: z.number().min(0).max(100),
  confidence: z.number().min(0).max(1),
  findings: z.array(z.object({ area: z.string(), issue: z.string(), fix: z.string() })),
});
export type Judgment = z.infer<typeof JudgmentSchema>;

export type CheckResult = {
  verdict: "on-brand" | "fix" | "needs a human";
  exact: DeterministicResult;
  judgment: Judgment | null;
  summary: string;
};

const HUMAN_BELOW = 0.6;

export async function checkOutput(brand: Brand, input: { markup?: string; text?: string }, model = "gemini-4-hydrogen"): Promise<CheckResult> {
  const exact = checkDeterministic(brand, stylesFromMarkup(input.markup ?? ""));
  let judgment: Judgment | null = null;
  const content = [input.text, input.markup?.slice(0, 20_000)].filter(Boolean).join("\n\n");
  if (content.trim()) {
    const call = await generate({
      model,
      json: true,
      temperature: 0.1,
      system: `You review work against a company's brand. Judge tone of voice and overall fit, not exact colors or fonts (those are checked separately). Be strict and concrete. Your confidence says how sure you are; when the brand gives too little guidance for this case, say so with low confidence.`,
      parts: [{
        text: `Brand ${brand.identity.name}\nVoice: ${JSON.stringify(brand.voice)}\nRules: ${brand.rules.map((r) => `- ${r.text}`).join("\n")}\n\nWork to review:\n${content}\n\nReturn JSON only: { "score": 0-100, "confidence": 0-1, "findings": [ { "area": string, "issue": string, "fix": string } ] }`,
      }],
    });
    const parsed = JudgmentSchema.safeParse(safeJson(call.text));
    judgment = parsed.success ? parsed.data : null;
  }

  const errors = exact.findings.filter((f) => f.severity === "error").length;
  const verdict: CheckResult["verdict"] =
    judgment && judgment.confidence < HUMAN_BELOW ? "needs a human" : errors > 0 || (judgment && judgment.score < 70) ? "fix" : "on-brand";
  const summary = [
    `Verdict: ${verdict}.`,
    `Exact checks ${exact.score}/100${exact.findings.length ? `: ${exact.findings.map((f) => f.message).join(" ")}` : "."}`,
    judgment ? `Tone and fit ${judgment.score}/100 (confidence ${judgment.confidence.toFixed(2)})${judgment.findings.length ? `: ${judgment.findings.map((f) => `${f.issue} Fix: ${f.fix}`).join(" ")}` : "."}` : "",
  ].filter(Boolean).join(" ");
  return { verdict, exact, judgment, summary };
}

function safeJson(text: string): unknown {
  try {
    return parseJson(text);
  } catch {
    return null;
  }
}
