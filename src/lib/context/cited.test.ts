import { test } from "node:test";
import assert from "node:assert/strict";
import { keepCitedOnly } from "./analyze.ts";
import type { CompanyContext } from "./schema.ts";

const SITE = "https://lumen.example/";
const fact = (text: string, source = SITE) => ({ text, source, confidence: 0.9 });

const ctx: CompanyContext = {
  overview: { whatTheyDo: fact("Roasts coffee"), category: fact("Coffee", "https://invented.example/x"), mission: null, founded: fact("2019", "https://invented.example/y"), headquarters: null, stage: null },
  products: [{ name: "Beans", description: "d", features: [], source: SITE }],
  pricing: { model: null, plans: [] },
  customers: { idealCustomer: fact("Commuters"), named: [], proofPoints: [fact("10k cups", "https://invented.example/z")] },
  positioning: { differentiators: [], competitors: [], outsideView: [] },
  people: [],
  messaging: { pillars: [], wordsTheyUse: [], wordsTheyAvoid: [], claims: [] },
  openQuestions: [],
};

test("facts citing unread sources are dropped or downgraded, and counted", () => {
  const { context, dropped } = keepCitedOnly(ctx, new Set([SITE]));
  assert.equal(dropped, 3);
  assert.equal(context.overview.founded, null);
  assert.equal(context.customers.proofPoints.length, 0);
  assert.equal(context.overview.category.confidence, 0.2); // required field stays, marked unsure
  assert.equal(context.products.length, 1);
});
