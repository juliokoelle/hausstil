import { test } from "node:test";
import assert from "node:assert/strict";
import { originsFor } from "./provenance.ts";
import { sampleBrand } from "./brand/fixture.ts";
import type { Brand } from "./brand/schema.ts";

test("a color added by a correction names the correction; site colors say so", () => {
  const v1 = sampleBrand;
  const v2: Brand = {
    ...sampleBrand,
    version: "1.1",
    tokens: { ...sampleBrand.tokens, colors: [...sampleBrand.tokens.colors, { hex: "#22C55E", name: "Green", role: "accent", usage: "CTA" }] },
    rules: [...sampleBrand.rules, { id: "r2", area: "color", text: "Green only on calls to action.", source: "corrected", confidence: 1, sinceVersion: "1.1" }],
    taste: [{ axis: "color", choice: "b", label: "Vivid", rule: "Fill cards with Ember." }],
  };
  v2.rules.push({ id: "r3", area: "color", text: "Fill cards with Ember.", source: "chosen", confidence: 1, sinceVersion: "1.0" });
  const o = originsFor(v2, [v1, v2], [{ version: "1.1", instruction: "add a green accent" }]);
  assert.deepEqual(o.colors["#22c55e"], { kind: "correction", version: "1.1", instruction: "add a green accent" });
  assert.deepEqual(o.colors["#c8553d"], { kind: "site" });
  assert.deepEqual(o.rules.r1, { kind: "site" });
  assert.deepEqual(o.rules.r2, { kind: "correction", version: "1.1", instruction: "add a green accent" });
  assert.deepEqual(o.rules.r3, { kind: "taste", label: "Vivid" });
});
