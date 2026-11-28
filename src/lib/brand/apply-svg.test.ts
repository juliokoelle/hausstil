import { test } from "node:test";
import assert from "node:assert/strict";
import { applyBrandToSvg, hslToRgb, rgbToHsl } from "./apply-svg.ts";
import { checkDeterministic, stylesFromMarkup } from "../check/deterministic.ts";
import { parseColor, toHex } from "../check/color.ts";
import { sampleBrand } from "./fixture.ts";

const chart = `<svg xmlns="http://www.w3.org/2000/svg"><rect fill="#ffffff"/><text fill="#000000" font-family="Saans, 'Helvetica Neue', Helvetica, Arial, sans-serif">Votes</text><line stroke="#9a9a9a"/><rect fill="#f5c518"/></svg>`;

test("hsl round trip keeps the color", () => {
  assert.equal(toHex(hslToRgb(rgbToHsl(parseColor("#c8553d")!))), "#c8553d");
});

test("a branded chart passes the deterministic checker", () => {
  const { svg, mapping } = applyBrandToSvg(chart, sampleBrand, "chart");
  assert.equal(mapping["#ffffff"], "#f6f1e9");
  assert.equal(mapping["#000000"], "#1b1a17");
  assert.match(svg, /font-family="'Inter'/);
  const result = checkDeterministic(sampleBrand, stylesFromMarkup(svg));
  assert.deepEqual(result.findings, []);
});

test("maps: light water becomes a light brand tint, alpha and named colors survive, and the checker accepts it", () => {
  const map = `<svg><rect fill="#e4ebf0"/><path fill="#e8e8e880"/><path fill="#f7d14ed9"/><path fill="#f7d14e"/><path stroke="black"/></svg>`;
  const { svg, mapping } = applyBrandToSvg(map, sampleBrand, "chart");
  const water = rgbToHsl(parseColor(mapping["#e4ebf0"])!);
  assert.ok(water.l > 0.8, "water stays light");
  assert.match(svg, /fill="#c8553dd9"/, "highlight takes the brand color and keeps its alpha");
  assert.match(svg, /stroke="#1b1a17"/, "named black becomes brand ink");
  assert.deepEqual(checkDeterministic(sampleBrand, stylesFromMarkup(svg)).findings.filter((f) => f.severity === "error"), []);
});

test("a brand without a chromatic color leaves the mascot's own colors alone", () => {
  const mono = structuredClone(sampleBrand);
  mono.tokens.colors = [
    { hex: "#09090b", name: "Void", role: "background", usage: "" },
    { hex: "#ffffff", name: "White", role: "text", usage: "" },
  ];
  const { mapping } = applyBrandToSvg(`<svg><path fill="#2fbf4a"/><path fill="#050505"/></svg>`, mono, "illustration");
  assert.equal(mapping["#2fbf4a"], undefined, "the green stays");
  assert.equal(mapping["#050505"], "#ffffff", "outlines take the brand ink");
});

test("an illustration keeps its shading but moves to the brand hue", () => {
  const fox = `<svg><path fill="#d85d02"/><path fill="#73340a"/><path fill="#f6e6d0"/><path fill="#d95d01"/><path fill="#111111"/></svg>`;
  const { mapping } = applyBrandToSvg(fox, sampleBrand, "illustration");
  const brandHue = rgbToHsl(parseColor("#c8553d")!).h;
  const light = rgbToHsl(parseColor(mapping["#d85d02"])!);
  const dark = rgbToHsl(parseColor(mapping["#73340a"])!);
  assert.ok(Math.abs(light.h - brandHue) < 1);
  assert.ok(dark.l < light.l, "shading order is kept");
  assert.equal(mapping["#111111"], "#1b1a17");
});
