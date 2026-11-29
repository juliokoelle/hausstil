import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { AnalyzeResult } from "../brand/analyze.ts";
import { sampleBrand } from "../brand/fixture.ts";
import type { CompanyResult } from "../context/analyze.ts";
import type { CompanyContext } from "../context/schema.ts";
import type { Inside } from "../inside.ts";
import type { Answer, RunEvent } from "../pipeline.ts";
import type { Readers } from "./read.ts";
import { ownSources } from "./step.ts";
import type { Understand } from "./step.ts";
import type { OwnFile } from "./store.ts";

const fact = (text: string) => ({ text, source: "inside:notes.md", confidence: 1 });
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
const companyInside: Inside = { docs: [{ name: "tokens.json", text: "{}" }], images: [], mascot: null };

// Every call a model, Tavily or Chrome would get is counted here instead.
function counted(over: { brand?: Understand["brand"]; readers?: Partial<Readers> } = {}) {
  const calls = { brand: [] as Inside[], company: [] as Inside[], pdf: 0, page: 0, look: 0 };
  const understand: Understand = {
    brand: async (inside) => (calls.brand.push(inside), over.brand ? over.brand(inside) : ({ brand: sampleBrand, calls: [] } satisfies AnalyzeResult)),
    company: async (inside) => (calls.company.push(inside), { context: company, calls: [], dropped: 0 } satisfies CompanyResult),
  };
  const readers: Readers = {
    pdf: async () => (calls.pdf++, "pdf text"),
    page: async () => (calls.page++, "page text"),
    look: async (url) => (calls.look++, { url, host: new URL(url).hostname, screenshot: Buffer.from(""), colors: [], fonts: [] }),
    ...over.readers,
  };
  return { calls, understand, readers };
}

test("skipped or left unanswered, nothing is read and no model is asked again", async () => {
  for (const answer of [null, { optionId: "skip" }] as (Answer | null)[]) {
    const { calls, understand, readers } = counted();
    const events: RunEvent[] = [];
    const own = await ownSources({ ask: async () => answer, emit: (e) => events.push(e), inside: companyInside, understand, readers });
    assert.equal(own, null);
    assert.deepEqual(calls, { brand: [], company: [], pdf: 0, page: 0, look: 0 });
    assert.deepEqual(events.map((e) => e.type), ["question", "answered"]);
    assert.deepEqual(events[1], { type: "answered", questionId: "sources", optionId: "skip", auto: answer === null });
  }
});

test("with the person's sources, the brand and the company are understood once more from them, in front of the company's files", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "inherit-step-"));
  await writeFile(path.join(dir, "a.md"), "Our voice is calm.");
  const notes: OwnFile = { id: "a", name: "notes.md", kind: "text", mimeType: "text/markdown", size: 18, path: path.join(dir, "a.md"), ready: true };
  const { calls, understand, readers } = counted({ readers: { look: async () => Promise.reject(new Error("timeout")) } });
  const events: RunEvent[] = [];
  const answer: Answer = { optionId: "use", files: [notes], urls: [{ url: "https://acme.com/press", as: "content" }, { url: "https://linear.app/", as: "style" }] };
  const own = await ownSources({ ask: async () => answer, emit: (e) => events.push(e), inside: companyInside, understand, readers });
  assert.ok(own);
  assert.equal(calls.brand.length, 1);
  assert.equal(calls.company.length, 1);
  assert.deepEqual(calls.brand[0].docs.map((d) => [d.name, Boolean(d.added)]), [["notes.md", true], ["acme.com/press", true], ["tokens.json", false]]);
  assert.equal(own.inside, calls.brand[0]);
  assert.equal(own.brand?.brand, sampleBrand);
  assert.equal(own.company?.context, company);
  assert.deepEqual(own.event, {
    type: "sources",
    read: [{ name: "notes.md", as: "file" }, { name: "acme.com/press", as: "content", url: "https://acme.com/press" }],
    failed: [{ name: "linear.app", reason: "This site could not be opened." }],
    again: true,
  });
  // The step itself says only what was asked; the pipeline sends what came of it.
  assert.deepEqual(events.map((e) => e.type), ["question", "answered"]);
});

test("style sites alone change nothing that was understood; a failed second look keeps the first", async () => {
  const styles = counted();
  const looked = await ownSources({ ask: async () => ({ optionId: "use", urls: [{ url: "https://linear.app/", as: "style" }] }), emit: () => {}, inside: null, understand: styles.understand, readers: styles.readers });
  assert.equal(styles.calls.brand.length + styles.calls.company.length, 0);
  assert.equal(looked?.inside, null);
  assert.equal(looked?.styles.length, 1);
  assert.equal(looked?.event.again, false);

  const failing = counted({ brand: async () => Promise.reject(new Error("Brand JSON invalid after retry")) });
  const page = { optionId: "use", urls: [{ url: "https://acme.com/kit", as: "content" as const }] };
  const own = await ownSources({ ask: async () => page, emit: () => {}, inside: null, understand: failing.understand, readers: failing.readers });
  assert.equal(own?.brand, null);
  assert.equal(own?.company?.context, company);
  assert.deepEqual(own?.event.failed, [{ name: "The brand", reason: "Could not be understood again with your sources, so it stays as the website shows it." }]);
  assert.equal(own?.event.again, true);
});
