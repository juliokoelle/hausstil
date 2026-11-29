import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { copyKey, touchpointsFor, writeTouchpoints } from "./touchpoints.ts";
import type { Touchpoints } from "./touchpoints.ts";
import { sampleBrand } from "./brand/fixture.ts";
import type { CompanyContext } from "./context/schema.ts";

// No request leaves this process: a model call waits here until the test fails it.
const waiting: (() => void)[] = [];
globalThis.fetch = (() => new Promise<Response>((_, reject) => waiting.push(() => reject(new Error("offline"))))) as typeof fetch;
delete process.env.GEMINI_API_KEY;

async function until(done: () => boolean): Promise<void> {
  for (let i = 0; i < 1000 && !done(); i++) await new Promise((r) => setImmediate(r));
  assert.ok(done(), "gave up waiting");
}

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

const storedCopy = (key: string): Touchpoints => ({
  hero: { eyebrow: "Fresh", headline: "Coffee before the city wakes", sub: "Roasted this week.", cta: "Order" },
  social: { headline: "Early cups", body: "Small batches.", tag: "New" },
  email: { subject: "Your beans", preheader: "Roasted Monday", headline: "This week", body: "Two new origins.", cta: "Taste" },
  key,
  version: "1.0",
  check: { verdict: "on-brand", fit: 90, summary: "" },
});

async function repoWith(stored: Touchpoints | null): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), "inherit-touchpoints-"));
  if (stored) {
    await mkdir(path.join(dir, "brand"), { recursive: true });
    await writeFile(path.join(dir, "brand", "touchpoints.json"), JSON.stringify(stored));
  }
  return dir;
}

test("a rewrite is paid for only when one really starts; refused, the stored copy stays", async () => {
  let asked = 0;
  const pay = (ok: boolean) => () => {
    asked++;
    return ok;
  };
  const fresh = storedCopy(copyKey(sampleBrand));
  assert.deepEqual(await touchpointsFor(await repoWith(fresh), sampleBrand, company, { write: pay(true) }), fresh);
  assert.equal(asked, 0);
  const old = storedCopy("older");
  assert.deepEqual(await touchpointsFor(await repoWith(old), sampleBrand, company, { write: pay(false) }), old);
  assert.equal(asked, 1);
  await assert.rejects(touchpointsFor(await repoWith(null), sampleBrand, company, { write: pay(false) }), /written the first time/);
  assert.equal(asked, 2);
  assert.equal(waiting.length, 0); // no model was asked
});

test("joining a rewrite that is already running costs nothing", async () => {
  process.env.GEMINI_API_KEY = "test"; // it only ever reaches the fetch above
  try {
    const dir = await repoWith(storedCopy("older"));
    let asked = 0;
    const pay = () => {
      asked++;
      return true;
    };
    const first = touchpointsFor(dir, sampleBrand, company, { write: pay });
    await until(() => waiting.length === 1); // the first rewrite waits for the model
    // The second request reads the brand's identity right before it decides; by then the rewrite is running.
    let decided = false;
    const watched = { ...sampleBrand, get identity() { decided = true; return sampleBrand.identity; } };
    const second = touchpointsFor(dir, watched, company, { write: pay });
    await until(() => decided);
    waiting.splice(0).forEach((fail) => fail());
    await Promise.all([assert.rejects(first, /offline/), assert.rejects(second, /offline/)]);
    assert.equal(asked, 1);
  } finally {
    delete process.env.GEMINI_API_KEY;
  }
});

test("copy with a claim only the company could allow is rewritten once, and a rewrite that passes is kept", async () => {
  const copy = (headline: string) => JSON.stringify({ ...storedCopy("x"), hero: { ...storedCopy("x").hero, headline } });
  const answers = [
    copy("The best coffee in Europe"),
    JSON.stringify({ score: 84, confidence: 0.9, findings: [{ area: "claims", issue: "It calls the coffee the best in Europe.", fix: "Claim only what the company can prove.", settledBy: "person" }] }),
    copy("Coffee before the city wakes"),
    JSON.stringify({ score: 80, confidence: 0.9, findings: [] }), // passes, though it scores below the first version
  ];
  const offline = globalThis.fetch;
  globalThis.fetch = (async () => Response.json({ candidates: [{ content: { parts: [{ text: answers.shift() }] } }] })) as typeof fetch;
  process.env.GEMINI_API_KEY = "test"; // every request is answered above
  try {
    const written = await writeTouchpoints(sampleBrand, company);
    assert.equal(written.hero.headline, "Coffee before the city wakes");
    assert.deepEqual([written.check.verdict, written.check.fit], ["on-brand", 80]);
    assert.equal(answers.length, 0);
  } finally {
    globalThis.fetch = offline;
    delete process.env.GEMINI_API_KEY;
  }
});
