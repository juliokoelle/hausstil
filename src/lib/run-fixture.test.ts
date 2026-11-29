import test from "node:test";
import assert from "node:assert/strict";
import { sampleBrand } from "./brand/fixture.ts";
import type { CompanyContext } from "./context/schema.ts";
import type { Stage } from "./pipeline.ts";
import { fixtureScript } from "./run-fixture.ts";
import type { Beat } from "./run-fixture.ts";

const fact = (text: string) => ({ text, source: "https://example.com/", confidence: 1 });
const company: CompanyContext = {
  overview: { whatTheyDo: fact("Roasts coffee"), category: fact("Coffee"), mission: null, founded: null, headquarters: null, stage: null },
  products: [{ name: "Beans", description: "", features: [], source: "https://example.com/" }],
  pricing: { model: null, plans: [] },
  customers: { idealCustomer: fact("Commuters"), named: [], proofPoints: [] },
  positioning: { differentiators: [], competitors: [], outsideView: [] },
  people: [],
  messaging: { pillars: [], wordsTheyUse: [], wordsTheyAvoid: [], claims: [] },
  openQuestions: [],
};
const option = (id: string, name: string) => ({ id, name, concept: "c", why: "w", file: `brand/mascot/options/option-${id}.svg` });

const flat = (beats: Beat[]): Beat[] => beats.flatMap((b) => (b.kind === "fork" ? [b, ...flat(b.beats)] : [b]));

test("a fixture follows the pipeline: every step starts and ends, four taste pairs, then the mascot, then done", () => {
  const script = fixtureScript({
    host: "example.com",
    brand: sampleBrand,
    company,
    visuals: {
      mascot: { name: "Bean", concept: "", personality: "", options: [option("a", "Bean"), option("b", "Cup"), option("c", "Leaf")] },
      visuals: [{ id: "map", title: "Map", kind: "map", request: "", basedOn: "", checkScore: 100, file: "visuals/map.svg" }],
    },
  });
  const beats = flat(script.beats);
  const stages = (status: "start" | "done") =>
    beats.flatMap((b) => (b.kind === "event" && b.event.type === "stage" && b.event.status === status ? [b.event.stage] : [])) as Stage[];
  assert.deepEqual(stages("start"), ["look", "read", "brand", "company", "sources", "taste", "plan", "draw", "choose", "guide"]);
  assert.deepEqual([...stages("done")].sort(), [...stages("start")].sort());

  const asks = beats.flatMap((b) => (b.kind === "ask" ? [b.question] : []));
  assert.deepEqual(asks.map((q) => q.id), ["sources", "taste-tone", "taste-density", "taste-shape", "taste-color", "mascot"]);
  assert.deepEqual(asks[0].options.map((o) => o.id), ["use", "skip"]);
  // Taste options are rendered in the brand, so the page can show them as cards.
  assert.ok(asks[1].options.every((o) => o.preview?.accent === "#c8553d"));
  assert.equal(asks[5].options[0].file, "brand/mascot/options/option-a.svg");

  const visual = beats.find((b) => b.kind === "event" && b.event.type === "visual");
  assert.deepEqual(visual?.kind === "event" ? visual.event : null, { type: "visual", id: "map", title: "Map", kind: "map", file: "brand/visuals/map.svg", checkScore: 100, error: undefined });
  const last = script.beats.at(-1);
  assert.equal(last?.kind === "event" ? last.event.type : null, "done");
});

test("a company with its own mascot is not asked about one", () => {
  const brand = { ...sampleBrand, assets: { ...sampleBrand.assets, mascot: { name: "Tara", personality: "", images: [{ expression: "main", path: "brand/mascot/mascot.webp" }] } } };
  const beats = flat(fixtureScript({ host: "example.com", brand, company }).beats);
  assert.equal(beats.filter((b) => b.kind === "ask" && b.question.kind === "mascot").length, 0);
  const mascot = beats.find((b) => b.kind === "event" && b.event.type === "visual" && b.event.kind === "mascot");
  assert.equal(mascot?.kind === "event" && mascot.event.type === "visual" ? mascot.event.file : null, "brand/mascot/mascot.webp");
});
