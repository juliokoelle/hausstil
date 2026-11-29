import { test } from "node:test";
import assert from "node:assert/strict";
import { applyBrandToSvg, hslToRgb, leadColor, rgbToHsl } from "./apply-svg.ts";
import type { Brand } from "./schema.ts";
import { checkDeterministic, stylesFromMarkup } from "../check/deterministic.ts";
import { contrastRatio, mix, parseColor, toHex } from "../check/color.ts";
import { sampleBrand } from "./fixture.ts";

const chart = `<svg xmlns="http://www.w3.org/2000/svg"><rect fill="#ffffff"/><text fill="#000000" font-family="Saans, 'Helvetica Neue', Helvetica, Arial, sans-serif">Votes</text><line stroke="#9a9a9a"/><rect fill="#f5c518"/></svg>`;

/** The sample brand with another palette, each color named by its role. */
const withPalette = (...colors: [string, Brand["tokens"]["colors"][number]["role"]][]): Brand => {
  const b = structuredClone(sampleBrand);
  b.tokens.colors = colors.map(([hex, role]) => ({ hex, name: role, role, usage: "" }));
  return b;
};
const ratio = (a: string, b: string) => contrastRatio(parseColor(a)!, parseColor(b)!);
const labelFill = (svg: string, label: string) => svg.match(new RegExp(`<text[^>]*\\sfill="(#[0-9a-f]{6})"[^>]*>${label}<`))?.[1] ?? "";
const TAVILY = withPalette(["#fffcf6", "background"], ["#f7f7f5", "surface"], ["#3c3a39", "text"], ["#1f1e1e", "primary"], ["#5f8072", "accent"], ["#81b09a", "secondary"], ["#eaeae2", "border"]);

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

test("a brand color the request named stays as F13 drew it, a light one on a dark brand included", () => {
  const dark = structuredClone(sampleBrand);
  dark.tokens.colors = [
    { hex: "#161616", name: "Night", role: "background", usage: "" },
    { hex: "#f2f2f2", name: "Chalk", role: "text", usage: "" },
    { hex: "#ddf299", name: "Lime", role: "accent", usage: "" },
  ];
  const drawn = `<svg><rect width="300" height="100" fill="#ffffff"/><rect x="10" y="10" width="120" height="32" fill="#ddf299"/><text x="70" y="30" font-size="11" text-anchor="middle" fill="#000000">Root Search</text><rect fill="#ffcf22"/></svg>`;
  const { svg, mapping } = applyBrandToSvg(drawn, dark, "chart");
  assert.equal(mapping["#ddf299"], undefined, "not tinted toward the dark background");
  assert.match(svg, /fill="#ddf299"/);
  assert.equal(mapping["#ffffff"], "#161616");
  assert.equal(mapping["#000000"], "#f2f2f2");
  assert.equal(mapping["#ffcf22"], "#ddf299", "a color F13 chose itself still takes the brand color");
  assert.ok(ratio(labelFill(svg, "Root Search"), "#ddf299") >= 4.5, "the label on the lime reads");
  assert.deepEqual(checkDeterministic(dark, stylesFromMarkup(svg)).findings, []);
});

test("the lead color is the first visibly colored one by role, not a near-white that HSL calls saturated", () => {
  assert.equal(leadColor(sampleBrand), "#c8553d");
  assert.equal(leadColor(TAVILY), "#81b09a");
  assert.equal(leadColor(withPalette(["#1a182f", "primary"], ["#211e38", "secondary"], ["#e600cf", "accent"], ["#a5008d", "accent"], ["#f7f7fa", "background"])), "#e600cf");
  assert.equal(leadColor(withPalette(["#000000", "primary"], ["#ffffff", "background"], ["#313131", "text"])), null);
});

test("F13's own colors take the lead color and its tints, not the near-white background", () => {
  const { mapping } = applyBrandToSvg(`<svg><rect fill="#ffffff"/><rect fill="#e6f0fa"/><rect fill="#fde68a"/><rect fill="#3b82f6"/></svg>`, TAVILY, "chart");
  const tint = (t: number) => toHex(mix(parseColor("#81b09a")!, parseColor("#fffcf6")!, t));
  assert.equal(mapping["#e6f0fa"], tint(0.88), "a light highlight is a light tint of the sage");
  assert.equal(mapping["#fde68a"], tint(0.65));
  assert.equal(mapping["#3b82f6"], "#81b09a");
  assert.ok(ratio(mapping["#e6f0fa"], "#fffcf6") > 1.05, "and still shows on the paper");
});

test("a label on a key node in the lead color reads on it, on a dark brand", () => {
  const dark = withPalette(["#121314", "background"], ["#f2f2f2", "text"], ["#aed2ff", "primary"]);
  const node = `<svg><rect width="200" height="100" fill="#ffffff" data-role="background"/><g data-part="k"><rect x="10" y="10" width="80" height="30" fill="#aed2ff"/><text x="50" y="29" font-size="11" text-anchor="middle" fill="#000000">Key</text></g></svg>`;
  const { svg } = applyBrandToSvg(node, dark, "chart");
  assert.match(svg, /<rect x="10" y="10" width="80" height="30" fill="#aed2ff"\/>/);
  assert.ok(ratio(labelFill(svg, "Key"), "#aed2ff") >= 4.5, `${labelFill(svg, "Key")} on #aed2ff`);
  assert.deepEqual(checkDeterministic(dark, stylesFromMarkup(svg)).findings, []);
});

test("raycast's flow: the highlighted step reads on the brand red, labels on white boxes or beside a swatch keep the ink", () => {
  const raycast = withPalette(["#ff6363", "primary"], ["#07080a", "background"], ["#1b1c1e", "surface"], ["#e6e6e6", "accent"], ["#ffffff", "text"], ["#9c9c9d", "muted"], ["#2f3031", "border"]);
  // From the redraw of 29.11.: the last step in the emphasis color, lettered in black by F13.
  const flow = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 195"><rect width="640" height="195" fill="#ffffff" data-role="background"/>`
    + `<g data-part="legend-1"><rect x="229.73" y="9.5" width="9" height="9" fill="#ff6363"/><text x="244.23" y="17.96" font-size="11" fill="#000000">Goal</text></g>`
    + `<g transform="translate(60 49)"><g data-part="press-single-hotkey"><rect x="0" y="7" width="152" height="32" fill="#ffffff" stroke="#000000" stroke-width="1.5"/><text x="76" y="26.97" font-size="11" fill="#000000" text-anchor="middle" data-role="label">Press single hotkey</text></g>`
    + `<g data-part="complete-task-without-context-switching"><rect x="190.5" y="82" width="139" height="44" rx="22" fill="#ff6363" stroke="#000000" stroke-width="1.5"/><text x="260" y="100.97" font-size="11" fill="#000000" text-anchor="middle" data-role="label">Complete task without</text><text x="260" y="114.97" font-size="11" fill="#000000" text-anchor="middle" data-role="label">context switching</text></g></g></svg>`;
  const { svg } = applyBrandToSvg(flow, raycast, "chart");
  assert.equal(labelFill(svg, "Complete task without"), "#07080a");
  assert.equal(labelFill(svg, "context switching"), "#07080a");
  assert.ok(ratio("#07080a", "#ff6363") >= 4.5);
  assert.equal(labelFill(svg, "Press single hotkey"), "#ffffff");
  assert.equal(labelFill(svg, "Goal"), "#ffffff", "beside the swatch, on the page");
  assert.doesNotMatch(svg, /paint-order/, "a label inside its box or on the page needs no halo");
});

test("cortea's map: a label across a region's border or touching one gets a halo that reads with it, one beside no region does not", () => {
  const cortea = withPalette(["#151514", "primary"], ["#193c24", "secondary"], ["#163449", "accent"], ["#fdfcf8", "background"], ["#f1f0ed", "surface"], ["#f6f1e0", "surface"], ["#5b5a58", "muted"]);
  // As F13 drew it on 29.11.: sea, land and the highlighted countries in a scaled group, labels in clipping groups with stroke="none".
  const label = (x: number, y: number, name: string) => `<g clip-path="url(#c)"><text x="${x}" y="${y}" fill="#141414" stroke="none" font-family="Saans,Helvetica Neue,Arial,sans-serif" font-size="2.2883" font-weight="600">${name}</text></g>`;
  const map = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="black" stroke-width="0.3" font-size="3"><defs><clipPath id="c"><rect x="0" y="0" width="100" height="100"/></clipPath></defs><rect x="0" y="0" width="100" height="100" stroke-width="0" fill="#ffffff" />`
    + `<g transform="matrix(0.7945 0 0 0.7945 4.5454 16)"><path d="M 0 0 L 100 0 L 100 100 L 0 100 Z" fill="#e4ebf0"/><polygon points="5,30 95,30 95,95 5,95" fill="#e8e8e880"/>`
    + `<polygon points="28,44 36,44 36,54 28,54" fill="#f7d14ed9"/><polygon points="40,50 48,50 48,62 40,62" fill="#f7d14ed9"/><polygon points="56,40.1 59.8,40.1 59.8,44 56,44" fill="#f7d14ed9"/>`
    + `${label(31.4681, 51.2358, "United Kingdom")}${label(46.1912, 57.6443, "Germany")}${label(60, 40, "Berlin")}${label(10, 80, "Lisbon")}</g></svg>`;
  const { svg, mapping } = applyBrandToSvg(map, cortea, "chart");
  assert.equal(mapping["#f7d14ed9"], "#163449", "the countries take the navy lead color");
  const text = (name: string) => svg.match(new RegExp(`<text[^>]*>${name}<`))?.[0] ?? "";
  // United Kingdom and Germany lie across a border; Berlin's first letter touches a region below its baseline, as on code.berlin's map.
  for (const name of ["United Kingdom", "Germany", "Berlin"]) {
    const tag = text(name);
    assert.match(tag, /\sfill="#2c2c2b"/, name);
    assert.ok(ratio("#2c2c2b", "#163449") < 3, `${name}: no single color reads on the navy and on the land`);
    for (const halo of [/\sstroke="#fdfcf8"/, /\sstroke-width="0\.572"/, /\spaint-order="stroke"/, /\sstroke-linejoin="round"/]) assert.match(tag, halo, name);
    assert.equal(tag.match(/\sstroke=/g)?.length, 1, `${name}: stroke="none" replaced, not doubled`);
    assert.ok(ratio("#2c2c2b", "#fdfcf8") >= 4.5, "the label reads on its halo");
  }
  assert.match(text("Lisbon"), /\sstroke="none"/, "on the land only: no halo");
  assert.doesNotMatch(text("Lisbon"), /paint-order/);
});

test("the studio's objects take the hue their request named, a muted one too; mascots keep the hue rule they were drawn with", () => {
  const laptop = `<svg viewBox="0 0 10 10"><g data-component-id="1"><path fill="#1699f9"/><path fill="#0b7fd4"/><path fill="#050505"/></g></svg>`;
  const hueOf = (hex: string) => rgbToHsl(parseColor(hex)!).h;
  const THEDELTA = withPalette(["#1a182f", "primary"], ["#211e38", "secondary"], ["#e600cf", "accent"], ["#a5008d", "accent"], ["#f7f7fa", "background"], ["#ffffff", "surface"], ["#6d6891", "muted"]);
  for (const [brand, hue] of [[TAVILY, 152], [THEDELTA, 306]] as const) {
    const { mapping } = applyBrandToSvg(laptop, brand, "illustration", leadColor(brand)!);
    for (const blue of ["#1699f9", "#0b7fd4"]) assert.ok(Math.abs(hueOf(mapping[blue]) - hue) < 2, `${blue} -> ${mapping[blue]}, hue ${hueOf(mapping[blue]).toFixed(0)}`);
    assert.ok(rgbToHsl(parseColor(mapping["#0b7fd4"])!).l < rgbToHsl(parseColor(mapping["#1699f9"])!).l, "shading order is kept");
  }
  assert.ok(rgbToHsl(parseColor("#81b09a")!).s < 0.25, "tavily's sage would count as grey by HSL saturation");
  // Without a hue, as for mascots, tavily's object takes the hue of its near-white paper, as its mascot did.
  assert.ok(Math.abs(hueOf(applyBrandToSvg(laptop, TAVILY, "illustration").mapping["#1699f9"]) - 40) < 2);
  assert.equal(applyBrandToSvg(laptop, TAVILY, "illustration", "#1f1e1e").mapping["#1699f9"], undefined, "a grey hue leaves the colors alone");
});

test("a grey brand's highlight box and a highlighted map region keep their labels readable", () => {
  // Vonage: F13's yellow box becomes the black of a brand without color, its black label the dark grey text.
  const vonage = withPalette(["#000000", "primary"], ["#ffffff", "background"], ["#313131", "text"], ["#d9d9d9", "border"]);
  const box = `<svg><rect width="400" height="100" fill="#ffffff"/><g data-part="v"><rect x="10" y="10" width="200" height="40" fill="#f5c518"/><text x="110" y="34" font-size="11" text-anchor="middle" fill="#000000">Vonage Platform</text></g></svg>`;
  const painted = applyBrandToSvg(box, vonage, "chart").svg;
  assert.match(painted, /fill="#000000"\/><text/);
  assert.equal(labelFill(painted, "Vonage Platform"), "#ffffff");
  // A map: the label sits on the highlighted region in the same coordinate space, inside a clipping group.
  const gradium = withPalette(["#121314", "background"], ["#f2f2f2", "text"], ["#aed2ff", "primary"]);
  const map = `<svg viewBox="0 0 100 100"><defs><clipPath id="c"><rect x="0" y="0" width="100" height="100"/></clipPath></defs><rect x="0" y="0" width="100" height="100" fill="#ffffff"/><g transform="matrix(0.8 0 0 0.8 4 12)"><path d="M 10 10 L 60 10 L 60 50 L 10 50 Z" fill="#f7d14ed9"/><g clip-path="url(#c)"><text x="20" y="30" fill="#141414" font-size="2.2">Paris</text><text x="70" y="30" fill="#141414" font-size="2.2">Sea</text></g></g></svg>`;
  const onMap = applyBrandToSvg(map, gradium, "chart").svg;
  assert.ok(ratio(labelFill(onMap, "Paris"), "#aed2ff") >= 4.5, "on the highlighted region");
  assert.ok(ratio(labelFill(onMap, "Sea"), "#121314") >= 4.5, "off it, on the paper");
});

test("a diagram's ink reads on the background even where the brand's text color does not", () => {
  // aikido.dev: indigo text on a near-black background, 1.03:1. The white of the palette becomes the ink.
  const aikido = withPalette(["#6551f3", "primary"], ["#141031", "text"], ["#111111", "background"], ["#ffffff", "background"], ["#f5f5f6", "surface"], ["#757575", "muted"], ["#e5e5e9", "border"], ["#00c07d", "success"]);
  const sheet = `<svg><rect width="640" height="378" fill="#ffffff" data-role="background"/><text x="320" y="31" font-size="15" fill="#000000">Aikido Security</text><g data-part="f"><rect x="0" y="100" width="120" height="59" fill="#d9d9d9"/><text x="60" y="120" font-size="11" text-anchor="middle" fill="#000000">AutoFix</text><text x="60" y="133" font-size="11" text-anchor="middle" fill="#5c5c5c">One PR per fix</text></g><text x="20" y="200" font-size="11" fill="#5c5c5c">From code to cloud</text></svg>`;
  const { svg, mapping } = applyBrandToSvg(sheet, aikido, "chart");
  assert.equal(mapping["#ffffff"], "#111111");
  assert.equal(mapping["#000000"], "#ffffff");
  for (const [fg, bg] of [["#000000", "#ffffff"], ["#5c5c5c", "#ffffff"], ["#000000", "#d9d9d9"], ["#5c5c5c", "#d9d9d9"]]) {
    assert.ok(ratio(mapping[fg], mapping[bg]) >= 4.5, `${fg} on ${bg}: ${ratio(mapping[fg], mapping[bg]).toFixed(2)}:1`);
  }
  assert.deepEqual(checkDeterministic(aikido, stylesFromMarkup(svg)).findings, []);
  // skylrk.com: no palette color reads on its pale background, so the ink is a near-black.
  const skylrk = withPalette(["#677f90", "primary"], ["#fbfbfb", "text"], ["#f7fcff", "background"], ["#f1f5f7", "surface"], ["#b3bfc7", "muted"]);
  const pale = applyBrandToSvg(sheet, skylrk, "chart");
  assert.equal(pale.mapping["#000000"], "#17171a");
  assert.ok(ratio(labelFill(pale.svg, "One PR per fix"), pale.mapping["#d9d9d9"]) >= 4.5, "the caption on its box");
  assert.ok(ratio(labelFill(pale.svg, "From code to cloud"), "#f7fcff") >= 4.5, "the caption on the page");
  assert.deepEqual(checkDeterministic(skylrk, stylesFromMarkup(pale.svg)).findings.filter((f) => f.severity === "error"), []);
});

test("a caption stays readable on its filled box, on a dark brand too", () => {
  const dark = structuredClone(sampleBrand);
  dark.tokens.colors = [
    { hex: "#07080a", name: "Base", role: "background", usage: "" },
    { hex: "#ffffff", name: "White", role: "text", usage: "" },
    { hex: "#9c9c9d", name: "Slate", role: "muted", usage: "" },
    { hex: "#ff6363", name: "Red", role: "primary", usage: "" },
  ];
  // F13's product sheet: feature boxes in #d9d9d9, the feature's line in #5c5c5c, names in black.
  const sheet = `<svg><rect fill="#ffffff" data-role="background"/><rect fill="#d9d9d9"/><text fill="#000000">Raycast AI</text><text fill="#5c5c5c">Built-in agent</text></svg>`;
  const { svg, mapping } = applyBrandToSvg(sheet, dark, "chart");
  assert.equal(mapping["#ffffff"], "#07080a");
  assert.equal(mapping["#000000"], "#ffffff");
  const on = (fg: string, bg: string) => contrastRatio(parseColor(mapping[fg])!, parseColor(mapping[bg])!);
  assert.ok(on("#5c5c5c", "#d9d9d9") >= 4.5, `caption on box ${on("#5c5c5c", "#d9d9d9").toFixed(2)}:1`);
  assert.ok(on("#000000", "#d9d9d9") >= 4.5);
  assert.deepEqual(checkDeterministic(dark, stylesFromMarkup(svg)).findings, []);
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
