import { test } from "node:test";
import assert from "node:assert/strict";
import { sampleBrand } from "./brand/fixture.ts";
import type { CompanyContext } from "./context/schema.ts";
import { planTaste } from "./taste.ts";

// The model is this stand-in: it keeps what it was sent and answers with four pairs of plain copy.
const sent: { parts: ({ text?: string; inlineData?: { mimeType: string; data: string } })[] }[] = [];
const version = { headline: "Coffee at dawn", sub: "Roasted this week.", cta: "Order", bullets: [], description: "d", rule: "r" };
globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
  sent.push((JSON.parse(String(init?.body)) as { contents: { parts: never[] }[] }).contents[0]);
  const pairs = ["tone", "density", "shape", "color"].map((axis) => ({ axis, a: version, b: version }));
  return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({ pairs }) }] } }] });
}) as typeof fetch;
process.env.GEMINI_API_KEY = "test"; // it only ever reaches the fetch above

const fact = (text: string) => ({ text, source: "https://example.com/", confidence: 1 });
const company: CompanyContext = {
  overview: { whatTheyDo: fact("Roasts coffee"), category: fact("Coffee"), mission: null, founded: null, headquarters: null, stage: null },
  products: [],
  pricing: { model: null, plans: [] },
  customers: { idealCustomer: fact("Commuters"), named: [], proofPoints: [] },
  positioning: { differentiators: [], competitors: [], outsideView: [] },
  people: [],
  messaging: { pillars: [], wordsTheyUse: [], wordsTheyAvoid: [], claims: [] },
  openQuestions: [],
};

test("sites the person likes go to the taste as screenshots and measurements, with the rule not to copy them", async () => {
  assert.equal((await planTaste(sampleBrand, company)).length, 4);
  const plain = sent[0];
  assert.equal(plain.parts.length, 1);
  assert.doesNotMatch(plain.parts[0].text ?? "", /likes the look/);

  const linear = { url: "https://linear.app/", host: "linear.app", screenshot: Buffer.from("png-bytes"), colors: ["#5e6ad2"], fonts: ["Inter"] };
  await planTaste(sampleBrand, company, [linear]);
  const liked = sent[1];
  // The same prompt as without them, and only then the sites.
  assert.ok(liked.parts[0].text?.startsWith(plain.parts[0].text ?? "-"));
  assert.match(liked.parts[0].text ?? "", /The person likes the look of these sites[\s\S]*linear\.app: colors #5e6ad2; fonts Inter/);
  assert.match(liked.parts[0].text ?? "", /let one option follow that direction in this brand's own colors and type\. Never copy their colors, logo, layout or words\./);
  assert.deepEqual(liked.parts.slice(1), [{ text: "Screenshot of linear.app, a site the person likes:" }, { inlineData: { mimeType: "image/png", data: Buffer.from("png-bytes").toString("base64") } }]);
});
