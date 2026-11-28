import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { GuidelineSchema, MascotConceptSchema, guidelineFor, guidelineKey } from "./guideline.ts";
import type { GuidelineFile } from "./guideline.ts";
import { sampleBrand } from "./brand/fixture.ts";
import type { CompanyContext } from "./context/schema.ts";

// Without a key every model call fails before it is sent, so no test here can reach a paid model.
delete process.env.GEMINI_API_KEY;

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
