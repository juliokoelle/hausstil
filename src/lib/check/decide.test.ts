import { test } from "node:test";
import assert from "node:assert/strict";
import { asksOwner, assess, decide, decidedOn, handoff, PASS, UNSURE_BELOW } from "./decide.ts";
import { checkDeterministic, stylesFromMarkup } from "./deterministic.ts";
import type { DeterministicResult } from "./deterministic.ts";
import { checkOutput, readJudgment } from "./judge.ts";
import type { CheckResult, Judgment } from "./judge.ts";
import { correctionFor, parseComment } from "../comments.ts";
import { sampleBrand } from "../brand/fixture.ts";

// Every model answer below is written out by hand; the tests that run the inspector answer its requests
// themselves, so no request leaves the process and no model is paid for.
process.env.GEMINI_API_KEY = "offline";
const answers: string[] = [];
const asked: { systemInstruction?: { parts: { text: string }[] } }[] = []; // what each request sent, to read the prompt
globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
  asked.push(JSON.parse(String(init?.body)));
  const text = answers.shift();
  if (text === undefined) throw new Error("offline: no answer left");
  return Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
}) as typeof fetch;

const clean: DeterministicResult = { findings: [], score: 100 };
const offPalette: DeterministicResult = {
  findings: [
    { severity: "error", area: "color", message: "#ff2d95 is not in the brand palette.", evidence: "#ff2d95" },
    { severity: "error", area: "typography", message: 'Font "Comic Sans MS" is not a brand font.', evidence: "'Comic Sans MS'" },
  ],
  score: 70,
};
const fontLeft: DeterministicResult = { findings: [offPalette.findings[1]], score: 85 };
const judged = (score: number, confidence = 0.9, findings: Judgment["findings"] = []): Judgment => ({ score, confidence, findings });
const claim: Judgment["findings"][number] = { area: "claims", issue: "It calls itself the best AI on the market.", fix: "Back it with proof or drop it.", settledBy: "person" };
const check = (exact: DeterministicResult, judgment: Judgment | null): CheckResult => ({ ...assess(exact, judgment, true), exact, judgment, summary: "" });

test("a clean draft with a sure, passing judgment is on-brand", () => {
  const r = assess(clean, judged(86), true);
  assert.equal(r.verdict, "on-brand");
  assert.equal(r.reason, "The exact checks pass, and tone and fit score 86 of 100.");
});

test("exact errors or a low score need a fix, and the reason says which", () => {
  assert.deepEqual(assess(offPalette, judged(86), true), { verdict: "fix", reason: "2 exact errors (color and typography)." });
  assert.deepEqual(assess(clean, judged(PASS - 1), true), { verdict: "fix", reason: `Tone and fit at ${PASS - 1} of 100, below ${PASS}.` });
  assert.equal(assess(fontLeft, judged(40), true).reason, '1 exact error (Font "Comic Sans MS" is not a brand font), and tone and fit at 40 of 100, below 70.');
});

test("an unsure or missing judgment goes to a person; with nothing to judge, the exact checks decide", () => {
  const unsure = assess(clean, judged(95, UNSURE_BELOW - 0.01), true);
  assert.equal(unsure.verdict, "needs a human");
  assert.match(unsure.reason, /unsure \(confidence 0\.59, below 0\.60\)/);
  assert.equal(assess(clean, null, true).verdict, "needs a human");
  assert.equal(assess(clean, null, false).verdict, "on-brand");
});

test("a question only the company can answer goes to a person, however well the draft scores", () => {
  const r = assess(clean, judged(92, 0.9, [claim, { ...claim, issue: "It promises a refund." }]), true);
  assert.equal(r.verdict, "needs a human");
  assert.equal(r.reason, "Only the company can decide this, not a rewrite: It calls itself the best AI on the market (and 1 more).");
});

test("a question for the company is named before an unsure confidence, and an unsure judgment names its first finding", () => {
  assert.match(assess(clean, judged(92, 0.3, [claim]), true).reason, /^Only the company can decide this, not a rewrite: It calls itself the best AI/);
  const casual: Judgment["findings"][number] = { area: "voice", issue: "It may be too casual for this brand.", fix: "Use the plain, calm register.", settledBy: "rewrite" };
  assert.equal(assess(clean, judged(80, 0.5, [casual]), true).reason, "The tone and fit judgment is unsure (confidence 0.50, below 0.60): It may be too casual for this brand.");
  // Rounded to two decimals, 0.5999 would read "0.60, below 0.60".
  assert.match(assess(clean, judged(95, 0.5999), true).reason, /\(confidence 0\.59, below 0\.60\)\.$/);
});

test("the decision: on-brand as it is, or fixed when the rewrite passes the same check", () => {
  assert.equal(decide(check(clean, judged(86)), null).outcome, "on-brand");
  assert.deepEqual(decide(check(offPalette, judged(38)), check(clean, judged(88))), {
    outcome: "fixed",
    reason: "The rewrite passes the same check: 2 exact errors fixed, and tone and fit went from 38 to 88 of 100.",
  });
});

test("the decision goes to a person when the fixed draft still falls short or its check is unsure", () => {
  const before = check(offPalette, judged(38));
  const low = decide(before, check(clean, judged(PASS - 6)));
  assert.equal(low.outcome, "needs a person");
  assert.equal(low.reason, `After the fix: Tone and fit at ${PASS - 6} of 100, below ${PASS}.`);
  assert.match(decide(before, check(fontLeft, judged(88))).reason, /^After the fix: 1 exact error \(Font "Comic Sans MS"/);
  assert.match(decide(before, check(clean, judged(90, 0.4))).reason, /^After the fix: The tone and fit judgment is unsure/);
  assert.match(decide(before, check(clean, null)).reason, /could not be judged/);
});

test("what the rewrite cannot settle stays with a person, even when the rewrite scores well", () => {
  const fixedWell = check(clean, judged(91));
  const company = decide(check(clean, judged(80, 0.9, [claim])), fixedWell);
  assert.equal(company.outcome, "needs a person");
  assert.match(company.reason, /best AI on the market/);
  assert.equal(decide(check(clean, judged(80, 0.3)), fixedWell).outcome, "needs a person");
  assert.equal(decide(check(offPalette, judged(80)), null).outcome, "needs a person"); // checked only, never fixed
});

test("a decision for a person carries the finding the person settles, from the check its reason is about", () => {
  const loud: Judgment["findings"][number] = { area: "voice", issue: "It shouts.", fix: "Write calmly, without exclamation marks.", settledBy: "rewrite" };
  assert.deepEqual(decide(check(clean, judged(80, 0.9, [loud, claim])), null).finding, claim);
  assert.deepEqual(decide(check(clean, judged(80, 0.4, [loud])), null).finding, loud); // unsure: its first finding
  const before = check(offPalette, judged(38, 0.9, [loud]));
  assert.equal(decide(before, check(clean, judged(60, 0.9, [{ ...loud, issue: "Still loud." }]))).finding?.issue, "Still loud.");
  // Only an exact error is left and tone and fit pass, so no finding of the judgment decided it: there is no rule to add.
  assert.equal(decide(before, check(fontLeft, judged(88, 0.9, [loud]))).finding, undefined);
  assert.equal(decide(check(clean, null), null).finding, undefined);
  assert.equal(decide(before, check(clean, judged(91))).finding, undefined); // fixed: nothing for a person
});

test("the handoff is one comment the comments route accepts: reason first, then the rule applying it adds, then what the draft says", () => {
  const decision = decide(check(clean, judged(80, 0.9, [claim])), null);
  const html = `<section style="color:#ff2d95"><style>h1{color:red}</style><h1>Revolutionize   your
workflow!!!</h1><p>Tom &amp; Jerry&#39;s pick</p></section>`;
  const comment = handoff(decision, html);
  assert.equal(comment.section, "Inspector");
  assert.equal(comment.text, `${decision.reason} If applied, agents follow: Back it with proof or drop it. Draft: "Revolutionize your workflow!!! Tom & Jerry's pick"`);
  assert.deepEqual(parseComment(comment), comment);
  assert.match(handoff(decision, "<svg><rect/></svg>").text, /Draft: "markup without text"$/);
  assert.equal(handoff({ ...decision, finding: undefined }, "<p>x</p>").text, `${decision.reason} Draft: "x"`);
});

test("a long reason and a long draft are cut to the comment limit, keeping the start of both and the whole rule", () => {
  const comment = handoff({ outcome: "needs a person", reason: `Only the company can decide this, not a rewrite: ${"very ".repeat(120)}long.` }, "word ".repeat(200));
  assert.ok(comment.text.length <= 400);
  assert.match(comment.text, /^Only the company can decide this/);
  assert.match(comment.text, /… Draft: "word word .*…"$/);
  assert.ok(!("error" in parseComment(comment)));
  // Applying puts the part of the page in front within the same 400 characters; the rule still reaches the correction whole.
  const rule = "Never call the product the best AI on the market unless the company can prove it.";
  const withRule = handoff({ outcome: "needs a person", reason: `It ${"really ".repeat(100)}claims a lot.`, finding: { ...claim, fix: rule } }, "<svg/>");
  assert.ok(correctionFor(withRule).endsWith(`If applied, agents follow: ${rule} Draft: "markup without text"`));
});

test("for a claim only the company can settle, the owner's answer leads the hand-off, and either answer becomes a rule when applied", () => {
  const decision = decide(check(clean, judged(80, 0.9, [claim])), null);
  assert.equal(asksOwner(decision), true);
  const draft = "<p>The best AI on the market.</p>";
  const no = handoff(decision, draft, "not allowed");
  assert.equal(no.text, `The owner does not allow this: ${decision.reason} If applied, agents follow: Back it with proof or drop it. Draft: "The best AI on the market."`);
  const yes = handoff(decision, draft, "allowed");
  assert.equal(yes.text, `The owner allows this: ${decision.reason} If applied, agents may do this without asking. Draft: "The best AI on the market."`);
  assert.doesNotMatch(yes.text, /Back it with proof/, "the judge's rule limits the claim, so it never goes with an allowed one");
  for (const comment of [no, yes]) {
    assert.deepEqual(parseComment(comment), comment);
    assert.equal(correctionFor(comment), `About the Inspector part of the brand: ${comment.text}`, "applied whole");
  }

  // Long parts give way in the reason only: the answer and the rule reach the correction whole.
  const rule = "Never call the product the best AI on the market unless the company can prove it.";
  const long: typeof decision = { outcome: "needs a person", reason: `Only the company can decide this, not a rewrite: ${"very ".repeat(120)}long.`, finding: { ...claim, fix: rule } };
  for (const [answer, lead, then] of [["not allowed", "The owner does not allow this: ", `If applied, agents follow: ${rule}`], ["allowed", "The owner allows this: ", "If applied, agents may do this without asking."]] as const) {
    const comment = handoff(long, "word ".repeat(200), answer);
    assert.ok(!("error" in parseComment(comment)), answer);
    const applied = correctionFor(comment);
    assert.ok(applied.startsWith(`About the Inspector part of the brand: ${lead}Only the company can decide this`), answer);
    assert.ok(applied.includes(`… ${then} Draft: "word word `), answer);
    assert.match(applied, /…"$/, answer);
  }

  // Nothing to allow: an unsure judgment, a rewrite that fell short, a draft that passed.
  const casual: Judgment["findings"][number] = { area: "voice", issue: "It may be too casual.", fix: "Use the calm register.", settledBy: "rewrite" };
  assert.equal(asksOwner(decide(check(clean, judged(80, 0.4, [casual])), null)), false);
  assert.equal(asksOwner(decide(check(offPalette, judged(38)), check(clean, judged(60, 0.9, [casual])))), false);
  assert.equal(asksOwner(decide(check(clean, judged(86)), null)), false);
  // Without an answer, the hand-off is the one it always was.
  assert.equal(handoff(decision, draft).text, `${decision.reason} If applied, agents follow: Back it with proof or drop it. Draft: "The best AI on the market."`);
});

test("the draft as a reader sees it: no comment fragments, character references decoded, never half an emoji", () => {
  const decision = decide(check(clean, judged(80, 0.9, [claim])), null);
  const text = handoff(decision, `<p>Tom&#8217;s pick &mdash; <!-- a > b --> fresh&#x21; &bogus; &constructor; &#xD800;</p>`).text;
  assert.match(text, /Draft: "Tom’s pick — fresh! &bogus; &constructor; &#xD800;"$/);
  assert.ok(handoff(decision, "😀".repeat(200)).text.isWellFormed());
  assert.ok(handoff({ outcome: "needs a person", reason: "😀".repeat(400) }, "x").text.isWellFormed());
});

test("the handoff quotes the draft its decision is about: the rewrite once the fixed draft fell short", () => {
  const sent = "<p>Big sale!!!</p>";
  const fixed = { markup: "<p>Your first cup.</p>" };
  const toFix = check(offPalette, judged(38));
  assert.equal(decidedOn({ before: toFix, after: check(clean, judged(60)), fixed }, sent), fixed.markup);
  assert.equal(decidedOn({ before: toFix, after: check(clean, judged(60)), fixed: { text: "Your first cup." } }, "Big sale!!!"), "Your first cup.");
  assert.equal(decidedOn({ before: check(clean, judged(80, 0.9, [claim])), after: check(clean, judged(90)), fixed }, sent), sent);
  assert.equal(decidedOn({ before: toFix, after: null, fixed: null }, sent), sent);
});

test("a judgment without settledBy, or with an unknown one, counts as rewrite; a broken answer is no judgment", () => {
  const read = readJudgment(JSON.stringify({ score: 60, confidence: 0.8, findings: [
    { area: "voice", issue: "Too loud.", fix: "Calmer." },
    { area: "claims", issue: "Best AI.", fix: "Drop it.", settledBy: "person" },
    { area: "voice", issue: "Caps.", fix: "Sentence case.", settledBy: "maybe" },
  ] }));
  assert.deepEqual(read?.findings.map((f) => f.settledBy), ["rewrite", "person", "rewrite"]);
  assert.equal(readJudgment("not json"), null);
  assert.equal(readJudgment(JSON.stringify({ score: 140, confidence: 0.8, findings: [] })), null);
});

test("the inspector attaches its decision: fixed when the rewrite passes, a person when the company must decide", async () => {
  const { inspect } = await import("./fix.ts");
  const markup = `<p style="color:#2563eb;font-family:'Comic Sans MS'">Big sale!!!</p>`;
  const rewrite = JSON.stringify({ markup: `<p style="color:#1b1a17;font-family:Inter">Your first cup, ready early.</p>`, changes: ["Calmer copy in Roast and Inter."] });

  answers.push(JSON.stringify({ score: 35, confidence: 0.9, findings: [{ area: "voice", issue: "Shouting.", fix: "Calm down.", settledBy: "rewrite" }] }), rewrite, JSON.stringify({ score: 88, confidence: 0.9, findings: [] }));
  const fixed = await inspect(sampleBrand, { markup }, { fix: true });
  assert.equal(fixed.decision.outcome, "fixed");
  assert.match(fixed.decision.reason, /2 exact errors fixed, and tone and fit went from 35 to 88 of 100/);
  assert.match(fixed.before.summary, /^Verdict: fix\. 2 exact errors \(color and typography\), and tone and fit at 35 of 100, below 70\./);

  answers.push(JSON.stringify({ score: 75, confidence: 0.9, findings: [{ area: "offer", issue: "It announces a sale the brand may not run.", fix: "Ask first.", settledBy: "person" }] }), rewrite, JSON.stringify({ score: 88, confidence: 0.9, findings: [] }));
  const person = await inspect(sampleBrand, { markup }, { fix: true });
  assert.equal(person.decision.outcome, "needs a person");
  assert.equal(person.decision.reason, "Only the company can decide this, not a rewrite: It announces a sale the brand may not run.");
  assert.equal(person.decision.finding?.fix, "Ask first.");
  assert.ok(person.fixed, "the person still gets the proposed fix to judge");
  assert.equal(answers.length, 0);
});

test("a rewrite that fails keeps a decision already made for a person; for a draft to fix, the failure still reaches the caller", async () => {
  const { inspect } = await import("./fix.ts");
  const markup = `<p style="color:#2563eb">The best AI on the market.</p>`;
  answers.push(JSON.stringify({ score: 80, confidence: 0.9, findings: [claim] }), "not json");
  const kept = await inspect(sampleBrand, { markup }, { fix: true });
  assert.equal(kept.decision.outcome, "needs a person");
  assert.deepEqual([kept.after, kept.fixed, kept.decision.finding?.issue], [null, null, claim.issue]);
  answers.push(JSON.stringify({ score: 35, confidence: 0.9, findings: [] })); // the rewrite then finds no answer
  await assert.rejects(inspect(sampleBrand, { markup }, { fix: true }), /no answer left/);
  assert.equal(answers.length, 0);
});

test("the judge is told that tone, colors and fonts are a rewrite's to settle, and to word a person's finding as a rule", async () => {
  answers.push(JSON.stringify({ score: 40, confidence: 0.5999, findings: [] }));
  const checked = await checkOutput(sampleBrand, { text: "HEY!!! LOOK!!!" });
  const system = asked.at(-1)?.systemInstruction?.parts[0]?.text ?? "";
  assert.match(system, /A loud or generic tone, wrong colors or fonts, or copy off the voice is always "rewrite"/);
  assert.match(system, /For a "person" finding, write the fix as the rule you would propose/);
  assert.doesNotMatch(checked.summary, /confidence 0\.60/); // the summary shows the confidence the reason shows
});

test("the example the machine can fix holds only what a rewrite settles: off-palette colors, a foreign font, a loud tone", async () => {
  const { fixableSample } = await import("./samples.ts");
  const { snapColors } = await import("./fix.ts");
  const markup = fixableSample(sampleBrand.identity.name);
  assert.deepEqual([...new Set(checkDeterministic(sampleBrand, stylesFromMarkup(markup)).findings.map((f) => f.area))], ["color", "typography"]);
  assert.equal(checkDeterministic(sampleBrand, stylesFromMarkup(snapColors(sampleBrand, markup))).findings.filter((f) => f.area === "color").length, 0);
  // No claim, offer, promise or number a person would have to approve.
  assert.doesNotMatch(markup.replace(/<[^>]*>/g, " "), /best|free|sale|guarantee|promise|buy|sign up|only|ever|\d|%/i);
});
