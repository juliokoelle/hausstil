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

test("the fix snaps off-palette colors to the nearest brand color and keeps palette colors", async () => {
  const { snapColors } = await import("./fix.ts");
  const out = snapColors(sampleBrand, `<div style="background:#ff00aa;color:#1b1a17"><a style="background:#00ff00">Go</a></div>`);
  assert.doesNotMatch(out, /#ff00aa|#00ff00/i);
  assert.match(out, /color:#1b1a17/);
  assert.equal(checkDeterministic(sampleBrand, stylesFromMarkup(out)).findings.filter((f) => f.area === "color" && f.severity === "error").length, 0);
});

test("the fix removes anything that could run", async () => {
  const { stripActive } = await import("./fix.ts");
  const out = stripActive(`<p onclick="alert(1)">Hi</p><script>alert(2)</script><a href="javascript:alert(3)">x</a><iframe src="https://x.test"></iframe>`);
  assert.doesNotMatch(out, /onclick|<script|javascript:|<iframe/i);
  assert.match(out, /<p>Hi<\/p>/);
});

test("the fix gives brand fonts their fallback", async () => {
  const { withFallbacks } = await import("./fix.ts");
  assert.equal(withFallbacks(sampleBrand, `<p style="font-family:'Inter';color:#1b1a17">x</p>`), `<p style="font-family:'Inter', system-ui, sans-serif;color:#1b1a17">x</p>`);
  assert.equal(withFallbacks(sampleBrand, `<p style="font-family:Fraunces, serif">x</p>`), `<p style="font-family:Fraunces, serif">x</p>`);
});

test("text on a brand color is picked by contrast", async () => {
  const { readableOn } = await import("../theme.ts");
  assert.equal(readableOn("#ff6363"), "#111111");
  assert.equal(readableOn("#1f232b"), "#ffffff");
  assert.equal(readableOn("#412bcf"), "#ffffff");
});

test("font names are tried as written and split at capitals", async () => {
  const { fontNameVariants } = await import("../theme.ts");
  assert.deepEqual(fontNameVariants("GeistMono"), ["GeistMono", "Geist Mono"]);
  assert.deepEqual(fontNameVariants("Kode Mono"), ["Kode Mono"]);
});

test("only plain CSS gradients pass as brand gradients", async () => {
  const { isSafeGradient } = await import("../brand/schema.ts");
  assert.equal(isSafeGradient("linear-gradient(135deg, #3050ff 0%, #aa59ff 100%)"), true);
  assert.equal(isSafeGradient("radial-gradient(34% 30% at 64% 68%, rgb(28 52 255 / 0.62), transparent 78%)"), true);
  assert.equal(isSafeGradient("url(https://evil.test/x.png)"), false);
  assert.equal(isSafeGradient("linear-gradient(red, blue); background: url(x)"), false);
});
