// What the inspector decides about a draft: it is on-brand, it was fixed automatically, or a person decides.
// Decided without a model, from the exact checks and the judgment it is given, so every path has a test.
import type { DeterministicResult } from "./deterministic.ts";
import type { Inspection } from "./fix.ts";
import type { CheckResult, Judgment } from "./judge.ts";

export const UNSURE_BELOW = 0.6; // judgment confidence under which a person reads the draft
export const PASS = 70; // tone and fit score a draft needs to go out

type Finding = Judgment["findings"][number];
// finding: what the person settles, when the judgment names it; the handoff makes its fix the rule that applying adds.
export type Decision = { outcome: "on-brand" | "fixed" | "needs a person"; reason: string; finding?: Finding };

/** One check's verdict and why, in one sentence. `asked`: there was something for tone and fit to judge. */
export function assess(exact: DeterministicResult, judgment: Judgment | null, asked: boolean): Pick<CheckResult, "verdict" | "reason"> {
  if (asked && !judgment) return { verdict: "needs a human", reason: "Tone and fit could not be judged." };
  // A rewrite keeps what the draft says and offers, so whether it may say it is the company's call.
  // Asked before the confidence, so an unsure judgment that also flags a claim still names the claim.
  const forPerson = (judgment?.findings ?? []).filter((f) => f.settledBy === "person");
  if (forPerson.length) return { verdict: "needs a human", reason: `Only the company can decide this, not a rewrite: ${named(forPerson)}.` };
  if (judgment && judgment.confidence < UNSURE_BELOW) {
    const first = judgment.findings.length ? `: ${named(judgment.findings)}` : "";
    return { verdict: "needs a human", reason: `The tone and fit judgment is unsure (confidence ${confidenceText(judgment.confidence)}, below ${UNSURE_BELOW.toFixed(2)})${first}.` };
  }
  const errors = exact.findings.filter((f) => f.severity === "error");
  const short = [
    errors.length === 1 ? `1 exact error (${bare(errors[0].message)})` : "",
    errors.length > 1 ? `${errors.length} exact errors (${new Intl.ListFormat("en").format([...new Set(errors.map((f) => f.area))])})` : "",
    judgment && judgment.score < PASS ? `tone and fit at ${judgment.score} of 100, below ${PASS}` : "",
  ].filter(Boolean);
  if (short.length) return { verdict: "fix", reason: `${upperFirst(short.join(", and "))}.` };
  const warnings = exact.findings.length; // no errors are left, so every finding is a warning
  const exactPart = `The exact checks pass${warnings ? ` with ${warnings} ${warnings === 1 ? "warning" : "warnings"}` : ""}`;
  return { verdict: "on-brand", reason: judgment ? `${exactPart}, and tone and fit score ${judgment.score} of 100.` : `${exactPart}.` };
}

/** The inspection's decision from the check before and, if a fix was made, the check after it. */
export function decide(before: CheckResult, after: CheckResult | null): Decision {
  if (before.verdict === "on-brand") return { outcome: "on-brand", reason: before.reason };
  // An unsure first judgment or a question for the company stays with a person, however well the rewrite scores.
  if (before.verdict === "needs a human") return toPerson(before.reason, before);
  if (!after) return toPerson(`Checked but not fixed: ${before.reason}`, before);
  if (after.verdict !== "on-brand") return toPerson(`After the fix: ${after.reason}`, after);
  const fixed = before.exact.findings.filter((f) => f.severity === "error").length;
  const [was, now] = [before.judgment?.score, after.judgment?.score];
  const gains = [
    fixed ? `${fixed} exact ${fixed === 1 ? "error" : "errors"} fixed` : "",
    now === undefined ? "" : was !== undefined && was !== now ? `tone and fit went from ${was} to ${now} of 100` : `tone and fit at ${now} of 100`,
  ].filter(Boolean);
  return { outcome: "fixed", reason: `The rewrite passes the same check: ${gains.join(", and ") || "no problems left"}.` };
}

/** A decision for a person, with the finding they settle: one only the company can answer, else the first, if tone and fit fell short. */
function toPerson(reason: string, check: CheckResult): Decision {
  const j = check.judgment;
  const finding = j?.findings.find((f) => f.settledBy === "person") ?? (j && (j.confidence < UNSURE_BELOW || j.score < PASS) ? j.findings[0] : undefined);
  return finding ? { outcome: "needs a person", reason, finding } : { outcome: "needs a person", reason };
}

/** The draft a decision is about: only a draft the check said to fix is decided again after its rewrite, so then the rewrite. */
export function decidedOn(inspection: Pick<Inspection, "before" | "after" | "fixed">, sent: string): string {
  const { before, after, fixed } = inspection;
  return before.verdict === "fix" && after ? (fixed?.markup ?? fixed?.text ?? sent) : sent;
}

// A comment keeps 400 characters, and applying it puts "About the Inspector part of the brand: " in front within the same 400.
const ROOM = 400 - "About the Inspector part of the brand: ".length;

/** The owner's answer to a question only the company can settle, such as whether a claim may be made. */
export type OwnerAnswer = "allowed" | "not allowed";

/** A decision the owner answers with allowed or not allowed: a claim, offer or promise only the company can settle. */
export const asksOwner = (decision: Decision) => decision.outcome === "needs a person" && decision.finding?.settledBy === "person";

/**
 * The comment that hands a draft to the owner: the owner's answer, if given, then the reason, the rule applying it adds,
 * and the draft. The reason gives way so the answer and the rule fit. Either answer becomes a rule when applied: the
 * judge's rule limits what it found, so it goes with "not allowed"; "allowed" lets agents do it.
 */
export function handoff(decision: Decision, draft: string, answer?: OwnerAnswer): { section: string; text: string } {
  const lead = answer === "allowed" ? "The owner allows this: " : answer === "not allowed" ? "The owner does not allow this: " : "";
  const fix = clip(oneLine(decision.finding?.fix ?? ""), 160);
  const rule = answer === "allowed" ? " If applied, agents may do this without asking." : fix ? ` If applied, agents follow: ${fix}${/[.!?…]$/.test(fix) ? "" : "."}` : "";
  const tail = ` Draft: "${clip(visibleText(draft), 120) || "markup without text"}"`;
  return { section: "Inspector", text: `${lead}${clip(oneLine(decision.reason), ROOM - lead.length - rule.length - tail.length)}${rule}${tail}` };
}

/** Confidence as shown: two decimals, never rounded up to the threshold it is below. */
export const confidenceText = (c: number) => (c < UNSURE_BELOW ? Math.min(c, UNSURE_BELOW - 0.01) : c).toFixed(2);

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", mdash: "—", ndash: "–", hellip: "…", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”" };

/** What a reader sees of a draft: markup without comments, tags, styles or scripts, on one line. */
function visibleText(draft: string): string {
  return oneLine(
    draft
      .replace(/<!--[\s\S]*?-->/g, " ") // first, as a comment may hold a ">" that would end a tag early
      .replace(/<(style|script)\b[\s\S]*?<\/\1\s*>/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .replace(/&(#\d+|#[xX][0-9a-fA-F]+|[a-zA-Z]+);/g, (whole, e: string) => character(e) ?? whole),
  );
}

/** The character a reference stands for, or undefined when it is not one this knows; such a reference stays as written. */
function character(e: string): string | undefined {
  if (!e.startsWith("#")) return Object.hasOwn(ENTITIES, e) ? ENTITIES[e] : undefined;
  const code = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1));
  // Only Unicode scalar values: a surrogate would be half a character, and past U+10FFFF fromCodePoint throws.
  return code > 0 && code <= 0x10ffff && (code < 0xd800 || code > 0xdfff) ? String.fromCodePoint(code) : undefined;
}

// Counted in UTF-16 units like the comment limit, but never cut between the two halves of an emoji.
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, /[\uD800-\uDBFF]/.test(s.charAt(n - 2)) ? n - 2 : n - 1).trimEnd()}…` : s);
const named = (findings: Finding[]) => `${clip(bare(findings[0].issue) || findings[0].area, 200)}${findings.length > 1 ? ` (and ${findings.length - 1} more)` : ""}`;
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();
const bare = (s: string) => s.trim().replace(/[\s.!?]+$/, "");
const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
