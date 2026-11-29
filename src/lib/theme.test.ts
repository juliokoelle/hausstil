import { test } from "node:test";
import assert from "node:assert/strict";
import { brandTheme } from "./theme.ts";
import { sampleBrand } from "./brand/fixture.ts";
import type { Brand } from "./brand/schema.ts";
import { contrastRatio, parseColor } from "./check/color.ts";

const withPalette = (...colors: [string, Brand["tokens"]["colors"][number]["role"]][]): Brand => {
  const b = structuredClone(sampleBrand);
  b.tokens.colors = colors.map(([hex, role]) => ({ hex, name: role, role, usage: "" }));
  return b;
};
const ratio = (a: string, b: string) => contrastRatio(parseColor(a)!, parseColor(b)!);

test("aikido.dev: the cards read in both modes, though its light surface sits on its dark background", () => {
  // Indigo text on near-black, so the text is guarded to #f5f5f6, the color of its own surface.
  const aikido = withPalette(["#6551f3", "primary"], ["#141031", "text"], ["#111111", "background"], ["#ffffff", "background"], ["#f5f5f6", "surface"], ["#757575", "muted"], ["#e5e5e9", "border"], ["#00c07d", "success"]);
  const { style, native } = brandTheme(aikido);
  assert.equal(native, "dark");
  for (const mode of ["bl", "bd"]) {
    const [text, surface] = [style[`--${mode}-text`], style[`--${mode}-surface`]];
    assert.ok(ratio(text, surface) >= 4.5, `${mode}: ${text} on ${surface}, ${ratio(text, surface).toFixed(2)}:1`);
  }
  assert.equal(style["--bd-bg"], "#111111", "the background stays as measured");
  assert.equal(style["--bd-surface"], "#212121", "the card is the background lifted 7% toward the text");
});

test("a surface that reads with the text stays as measured", () => {
  const raycast = withPalette(["#ff6363", "primary"], ["#07080a", "background"], ["#1b1c1e", "surface"], ["#ffffff", "text"]);
  assert.equal(brandTheme(raycast).style["--bd-surface"], "#1b1c1e");
  assert.equal(brandTheme(sampleBrand).style["--bl-surface"], "#f6f1e9");
});
