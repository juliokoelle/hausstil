import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, realpath, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { CONCEPT_SYSTEM, GUIDELINE_SYSTEM, GuidelineSchema, MascotConceptSchema, guidelineFor, guidelineKey } from "./guideline.ts";
import type { GuidelineFile } from "./guideline.ts";
import { sampleBrand } from "./brand/fixture.ts";
import type { Brand } from "./brand/schema.ts";
import type { CompanyContext } from "./context/schema.ts";
import { BrandStore } from "./store/db.ts";

// Without a key every model call fails before it is sent, so no test here can reach a paid model.
delete process.env.GEMINI_API_KEY;
// The one test that sets a key answers every request itself, by hand: none leaves the process.
type Sent = { systemInstruction?: { parts: { text: string }[] }; generationConfig?: { responseModalities?: string[] } };
const offline = (): string => {
  throw new Error("offline");
};
let answer: (sent: Sent) => string | Promise<string> = offline;
globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
  const text = await answer(JSON.parse(String(init?.body)) as Sent);
  return Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
}) as typeof fetch;

const storedGuideline = (key: string) => ({ key, version: "1.0", generatedAt: "", guideline: {}, concept: null, states: [] }) as unknown as GuidelineFile;

async function repoWith(stored: GuidelineFile | null): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), "inherit-guideline-"));
  if (stored) {
    await mkdir(path.join(dir, "brand"), { recursive: true });
    await writeFile(path.join(dir, "brand", "guideline.json"), JSON.stringify(stored));
  }
  return dir;
}

test("a rewrite is paid for only when one really starts; refused, the stored guideline stays", async () => {
  const company = {} as CompanyContext; // never read: nothing here is rewritten
  let asked = 0;
  const pay = (ok: boolean) => () => {
    asked++;
    return ok;
  };
  const fresh = storedGuideline(guidelineKey(sampleBrand));
  assert.deepEqual(await guidelineFor(await repoWith(fresh), sampleBrand, company, { write: pay(true) }), fresh);
  assert.equal(asked, 0);
  const old = storedGuideline("older");
  assert.deepEqual(await guidelineFor(await repoWith(old), sampleBrand, company, { write: pay(false) }), old);
  assert.equal(asked, 1);
  await assert.rejects(guidelineFor(await repoWith(null), sampleBrand, company, { write: pay(false) }), /written the first time/);
  assert.equal(asked, 2);
  assert.deepEqual(await guidelineFor(await repoWith(old), sampleBrand, company, { write: false }), old); // without access, as before
});

test("common answer shapes are accepted: a ratio map, 'Name: text' items, a register sentence", () => {
  const partial = {
    core: { claim: "c", claimIsTheirs: true, idea: "i", values: ["Proof: every answer has a source", "Clarity: five buttons", "Handover: before someone leaves"], metaphors: [], register: "Between Linear and Mercura.", verdict: "v" },
    color: { roles: [{ hex: "#123456", name: "Night", job: "Text", onLight: "", onDark: "#fff", never: [] }], ratio: { Night: 50, Paper: 50 }, gradients: [], forbidden: [] },
    type: { families: ["Geist: interface"], levels: [{ name: "H1", sizePx: 64, lineHeight: 1.02, weight: 300, use: "x" }, { name: "Body", sizePx: 14, lineHeight: 1.55, weight: 400, use: "x" }, { name: "Meta", sizePx: 12, lineHeight: 1.4, weight: 400, use: "x" }], treatments: [], limits: [] },
    form: { grid: "4 px", radii: { Cards: 16 }, shadow: "s", focus: "f", layout: [] },
    motion: { curves: [{ name: "Enter", value: "cubic-bezier(.16,1,.3,1)", use: "u" }], durations: [{ name: "Fast", ms: 160, use: "u" }], behaviors: [] },
    voice: { character: "c", address: { Website: "du" }, rules: ["a", "b", "c"], banned: [], examples: ["Error: Something went wrong, try again", "Praise: 18 of 24 topics saved", "Empty: Nothing here yet"] },
    not: ["a", "b", "c"],
  };
  const r = GuidelineSchema.safeParse(partial);
  assert.equal(r.success, true, r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3)));
  if (!r.success) return;
  assert.deepEqual(r.data.color.ratio, [{ label: "Night", percent: 50 }, { label: "Paper", percent: 50 }]);
  assert.equal(r.data.core.values[0].name, "Proof");
  assert.equal(r.data.color.roles[0].onLight, null);
  assert.deepEqual(r.data.voice.address, [{ channel: "Website", form: "du" }]);
  const asText = GuidelineSchema.safeParse({ ...partial, color: { ...partial.color, ratio: ["Alabaster Canvas 55%", "45% Ink on paper"] } });
  assert.equal(asText.success, true);
  if (asText.success) assert.deepEqual(asText.data.color.ratio, [{ label: "Alabaster Canvas", percent: 55 }, { label: "Ink on paper", percent: 45 }]);
});

test("a mascot concept needs states the person can draw", () => {
  const r = MascotConceptSchema.safeParse({ derivation: "d", anatomy: "a puffy bar", forms: ["Avatar: status", "Cursor: writes along"], states: [], rules: ["a", "b", "c", "d"], motion: ["a", "b"], scenes: { Interview: "listens" } });
  assert.equal(r.success, false);
});

test("a rewritten guideline renders the skill again: the new concept's states, no word of a previous mascot, from the brand saved now", async () => {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), "inherit-guideline-skill-")));
  const cwd = process.cwd();
  process.chdir(root); // pipeline.ts, which repo-write.ts loads, takes its data folder from the working directory
  process.env.GEMINI_API_KEY = "offline";
  try {
    const { writeAgentFiles } = await import("./repo-write.ts");
    const dir = path.join(root, "data", "context", "acme.com");
    const skill = () => readFile(path.join(dir, "skills", "on-brand", "SKILL.md"), "utf8");
    const fact = (text: string) => ({ text, source: "https://acme.com/", confidence: 1 });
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
    const withMascot = (version: string, name: string, file: string): Brand => ({
      ...sampleBrand,
      identity: { ...sampleBrand.identity, slug: "acme", name: "Acme", sourceUrl: "https://acme.com/" },
      version,
      parentVersion: version === "1.0" ? null : "1.0",
      assets: { ...sampleBrand.assets, mascot: { name, personality: "Calm.", images: [{ expression: "main", path: file }] } },
    });
    const tex = withMascot("1.0", "Tex", "brand/mascot/tex.jpg");
    const kit = withMascot("1.1", "Kit", "brand/mascot/kit.jpg");
    const store = new BrandStore(path.join(root, "data", "hausstil.sqlite"));
    store.insert(tex);
    store.insert(kit);
    store.close();
    await mkdir(path.join(dir, "brand", "mascot"), { recursive: true });
    await writeFile(path.join(dir, "brand", "mascot", "kit.jpg"), "a picture the stub never looks at");
    await writeFile(path.join(dir, "brand.json"), JSON.stringify(kit));
    // The guideline on disk was written for Tex, so after the switch to Kit the skill offers none of its states.
    const forTex = { key: "older", version: "1.0", generatedAt: "", guideline: {}, concept: { states: [{ name: "Perched", when: "Always.", expression: "On one leg" }] }, states: [{ name: "Perched", file: "brand/mascot/states/1-perched.png" }] };
    await writeFile(path.join(dir, "brand", "guideline.json"), JSON.stringify(forTex));
    await writeAgentFiles(dir, kit);
    assert.match(await skill(), /still describes the previous mascot/);

    const states = ["Curious", "Focused", "Proud", "Sleepy"];
    // While the guideline is written, the owner applies a correction: v1.2 is saved, and the files must keep it.
    const corrected: Brand = { ...kit, version: "1.2", parentVersion: "1.1" };
    answer = async (sent) => {
      const system = sent.systemInstruction?.parts[0]?.text;
      if (system === GUIDELINE_SYSTEM) {
        await writeFile(path.join(dir, "brand.json"), JSON.stringify(corrected));
        return JSON.stringify({
          core: { claim: "c", claimIsTheirs: true, idea: "i", values: ["Proof: every answer has a source", "Clarity: five buttons", "Calm: nothing shouts"], metaphors: [], register: "Between calm and exact.", verdict: "v" },
          color: { roles: [{ hex: "#c8553d", name: "Ember", job: "Action", onLight: null, onDark: null, never: [] }], ratio: { Oat: 60, Roast: 40 }, gradients: [], forbidden: [] },
          type: { families: ["Inter: everything"], levels: [{ name: "H1", sizePx: 56, lineHeight: 1.05, weight: 600, use: "x" }, { name: "Body", sizePx: 17, lineHeight: 1.55, weight: 400, use: "x" }, { name: "Meta", sizePx: 12, lineHeight: 1.4, weight: 400, use: "x" }], treatments: [], limits: [] },
          form: { grid: "8 px", radii: { Cards: 12 }, shadow: "s", focus: "f", layout: [] },
          motion: { curves: [{ name: "Settle", value: "cubic-bezier(0.22, 1, 0.36, 1)", use: "u" }], durations: [{ name: "Fast", ms: 160, use: "u" }], behaviors: [] },
          voice: { character: "c", address: { Website: "you" }, rules: ["a", "b", "c"], banned: [], examples: ["Error: Try again", "Praise: Done", "Empty: Nothing yet"] },
          not: ["a", "b", "c"],
        });
      }
      if (system === CONCEPT_SYSTEM) {
        return JSON.stringify({
          derivation: "From the owl in the logo.",
          anatomy: "A round owl",
          forms: ["Avatar: status", "Cursor: writes along"],
          states: states.map((name) => ({ name, when: `When ${name.toLowerCase()}.`, expression: "Eyes and pose change" })),
          rules: ["One per view", "At least 24 px", "Never over text", "Owns no color"],
          motion: ["Rests most of the time", "Blinks rarely"],
          scenes: { Inspector: "watches the check" },
        });
      }
      throw new Error("offline: no pictures"); // the states stay undrawn
    };
    const written = await guidelineFor(dir, kit, company, { write: true });
    assert.deepEqual(written.concept?.states.map((s) => s.name), states);
    const after = await skill();
    assert.match(after, /^Brand v1\.2\. /m, "from the brand saved now, so the correction is not rolled back");
    for (const name of states) assert.match(after, new RegExp(`\\n  - \\*\\*${name}\\*\\*: When ${name.toLowerCase()}\\.`), name);
    assert.doesNotMatch(after, /previous mascot|Perched/);
    assert.match(await readFile(path.join(dir, "brand", "mascot-concept.md"), "utf8"), /^# Kit: mascot concept for Acme/);
  } finally {
    answer = offline;
    delete process.env.GEMINI_API_KEY;
    process.chdir(cwd);
  }
});
