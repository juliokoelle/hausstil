import { test } from "node:test";
import assert from "node:assert/strict";
import { contrastRatio, deltaE, parseColor } from "./color.ts";
import { checkDeterministic, stylesFromMarkup } from "./deterministic.ts";
import { sampleBrand } from "../brand/fixture.ts";

test("contrast of black on white is 21:1", () => {
  assert.equal(Math.round(contrastRatio(parseColor("#000")!, parseColor("#fff")!)), 21);
});

test("identical colors have zero distance", () => {
  assert.equal(deltaE(parseColor("#c8553d")!, parseColor("rgb(200, 85, 61)")!), 0);
});

test("on-brand markup passes cleanly", () => {
  const svg = `<svg><rect fill="#f6f1e9"/><text fill="#1b1a17" font-family="Fraunces, serif">Hi</text><rect fill="#c8553d"/></svg>`;
  const result = checkDeterministic(sampleBrand, stylesFromMarkup(svg));
  assert.deepEqual(result.findings, []);
  assert.equal(result.score, 100);
});

test("off-palette color and foreign font are errors", () => {
  const html = `<div style="background:#2563eb;font-family:Comic Sans MS">Sale</div>`;
  const { findings } = checkDeterministic(sampleBrand, stylesFromMarkup(html));
  assert.ok(findings.some((f) => f.area === "color" && f.severity === "error"));
  assert.ok(findings.some((f) => f.area === "typography" && f.severity === "error"));
});

test("a near-miss of a brand color is a warning, not an error", () => {
  const { findings } = checkDeterministic(sampleBrand, { colors: ["#c4583f"], fonts: [], textPairs: [] });
  assert.equal(findings.length, 0); // deltaE 3.1, within the same-color tolerance
  const near = checkDeterministic(sampleBrand, { colors: ["#e07050"], fonts: [], textPairs: [] }); // deltaE 9.7
  assert.equal(near.findings[0]?.severity, "warning");
});

test("low contrast text is flagged", () => {
  const { findings } = checkDeterministic(sampleBrand, {
    colors: [],
    fonts: [],
    textPairs: [{ foreground: "#7a8b6f", background: "#f6f1e9", sample: "Fine print" }],
  });
  assert.equal(findings[0]?.area, "contrast");
});

test("generic font families are allowed", () => {
  const { findings } = checkDeterministic(sampleBrand, { colors: [], fonts: ["sans-serif", "-apple-system"], textPairs: [] });
  assert.deepEqual(findings, []);
});
