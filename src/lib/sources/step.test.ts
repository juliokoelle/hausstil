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

// Every call a model, Tavily or Chrome would get is counted here instead, and so is the run letting go of the files.
function counted(over: { brand?: Understand["brand"]; company?: Understand["company"]; readers?: Partial<Readers> } = {}) {
  const calls = { brand: [] as Inside[], company: [] as Inside[], pdf: 0, page: 0, look: 0, order: [] as string[] };
  const understand: Understand = {
    brand: async (inside) => (calls.brand.push(inside), calls.order.push("brand"), over.brand ? over.brand(inside) : ({ brand: sampleBrand, calls: [] } satisfies AnalyzeResult)),
    company: async (inside) => (calls.company.push(inside), calls.order.push("company"), over.company ? over.company(inside) : ({ context: company, calls: [], dropped: 0 } satisfies CompanyResult)),
  };
  const readers: Readers = {
    pdf: async () => (calls.pdf++, calls.order.push("pdf"), "pdf text"),
    page: async () => (calls.page++, calls.order.push("page"), "page text"),
    look: async (url) => (calls.look++, { url, host: new URL(url).hostname, screenshot: Buffer.from(""), colors: [], fonts: [] }),
    ...over.readers,
  };
  const release = async () => void calls.order.push("release");
  return { calls, understand, readers, release };
}

test("skipped or left unanswered, nothing is read, no model is asked again, and the files go at once", async () => {
  for (const answer of [null, { optionId: "skip" }] as (Answer | null)[]) {
    const { calls, understand, readers, release } = counted();
    const events: RunEvent[] = [];
    const own = await ownSources({ ask: async () => answer, emit: (e) => events.push(e), inside: companyInside, understand, readers, release });
    assert.equal(own, null);
    assert.deepEqual(calls, { brand: [], company: [], pdf: 0, page: 0, look: 0, order: ["release"] });
    assert.deepEqual(events.map((e) => e.type), ["question", "answered"]);
    assert.deepEqual(events[1], { type: "answered", questionId: "sources", optionId: "skip", auto: answer === null });
  }
});

test("with the person's sources, the brand and the company are understood once more from them, in front of the company's files", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "inherit-step-"));
  await writeFile(path.join(dir, "a.md"), "Our voice is calm.");
  const notes: OwnFile = { id: "a", name: "notes.md", kind: "text", mimeType: "text/markdown", size: 18, path: path.join(dir, "a.md"), ready: true };
  const { calls, understand, readers, release } = counted({ readers: { look: async () => Promise.reject(new Error("timeout")) } });
  const events: RunEvent[] = [];
  const answer: Answer = { optionId: "use", files: [notes], urls: [{ url: "https://acme.com/press", as: "content" }, { url: "https://linear.app/", as: "style" }] };
  const own = await ownSources({ ask: async () => answer, emit: (e) => events.push(e), inside: companyInside, understand, readers, release });
  assert.ok(own);
  assert.equal(calls.brand.length, 1);
  assert.equal(calls.company.length, 1);
  assert.deepEqual(calls.brand[0].docs.map((d) => [d.name, Boolean(d.added)]), [["notes.md", true], ["acme.com/press", true], ["tokens.json", false]]);
  // The files go as soon as they are read, before the models take their time with them.
  assert.deepEqual(calls.order, ["page", "release", "brand", "company"]);
  assert.equal(own.inside, calls.brand[0]);
  assert.equal(own.brand?.brand, sampleBrand);
  assert.equal(own.company?.context, company);
  assert.deepEqual(own.event, {
    type: "sources",
    read: [{ name: "notes.md", as: "file" }, { name: "acme.com/press", as: "content", url: "https://acme.com/press" }],
    failed: [{ name: "linear.app", reason: "This site could not be opened." }],
    again: { brand: true, company: true },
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
  assert.deepEqual(looked?.event.again, { brand: false, company: false });

  const failing = counted({ brand: async () => Promise.reject(new Error("Brand JSON invalid after retry")) });
  const page = { optionId: "use", urls: [{ url: "https://acme.com/kit", as: "content" as const }] };
  const own = await ownSources({ ask: async () => page, emit: () => {}, inside: null, understand: failing.understand, readers: failing.readers });
  assert.equal(own?.brand, null);
  assert.equal(own?.company?.context, company);
  assert.deepEqual(own?.event.failed, [{ name: "The brand", reason: "Could not be understood again with your sources, so it stays as the website shows it." }]);
  assert.deepEqual(own?.event.again, { brand: false, company: true });
  // The company rests on the page now, so it is part of the internal sources from here on.
  assert.deepEqual(own?.inside?.docs.map((d) => d.name), ["acme.com/kit"]);
});

test("images alone are understood with the brand only: the company reads text, and its first result stays", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "inherit-step-"));
  await writeFile(path.join(dir, "a.png"), Buffer.from([0x89, 0x50]));
  const shot: OwnFile = { id: "a", name: "shot.png", kind: "image", mimeType: "image/png", size: 2, path: path.join(dir, "a.png"), ready: true };
  const { calls, understand, readers } = counted();
  const own = await ownSources({ ask: async () => ({ optionId: "use", files: [shot] }), emit: () => {}, inside: companyInside, understand, readers });
  assert.equal(calls.brand.length, 1);
  assert.equal(calls.company.length, 0);
  assert.equal(own?.company, null);
  assert.deepEqual(own?.event.again, { brand: true, company: false });
});

test("the page names what the models cite, leaves out what did not fit, and keeps the internal sources when nothing rests on them", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "inherit-step-"));
  const files: OwnFile[] = [];
  for (const [i, name] of ["tokens.json", "a.png", "b.png", "c.png", "d.png", "e.png", "f.png", "g.png"].entries()) {
    await writeFile(path.join(dir, `${i}`), name.endsWith(".png") ? Buffer.from([0x89, 0x50]) : "{}");
    files.push({ id: `${i}`, name, kind: name.endsWith(".png") ? "image" : "text", mimeType: name.endsWith(".png") ? "image/png" : "application/json", size: 2, path: path.join(dir, `${i}`), ready: true });
  }
  const failing = async () => Promise.reject(new Error("Company JSON invalid after retry"));
  const { understand, readers } = counted({ brand: failing, company: failing });
  const own = await ownSources({ ask: async () => ({ optionId: "use", files }), emit: () => {}, inside: companyInside, understand, readers });
  assert.ok(own);
  // tokens.json is the company's own file already, so the person's is cited as tokens-2.json, and shown so.
  assert.deepEqual(own.event.read.map((r) => r.name), ["tokens-2.json", "a.png", "b.png", "c.png", "d.png", "e.png", "f.png"]);
  assert.deepEqual(own.event.failed.map((f) => f.name), ["g.png", "The brand", "The company"]);
  assert.deepEqual(own.event.again, { brand: false, company: false });
  // Neither understanding rests on the person's files, so inside.md and what follows keep the company's own.
  assert.equal(own.inside, companyInside);
});
