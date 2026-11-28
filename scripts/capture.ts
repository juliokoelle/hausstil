// Usage: npm run capture -- <url>
// Writes data/captures/<host>/{viewport.png,full.png,signals.json}
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { capture } from "../src/lib/extract/capture.ts";

const url = process.argv[2];
if (!url) {
  console.error("Usage: npm run capture -- <url>");
  process.exit(1);
}

const started = Date.now();
const result = await capture(url);
const host = new URL(result.finalUrl).hostname.replace(/^www\./, "");
const dir = path.join("data", "captures", host);
await mkdir(dir, { recursive: true });
await writeFile(path.join(dir, "viewport.png"), result.screenshot);
await writeFile(path.join(dir, "full.png"), result.fullPage);
await writeFile(path.join(dir, "signals.json"), JSON.stringify({ ...result, screenshot: undefined, fullPage: undefined }, null, 2));

const s = result.signals;
console.log(`${result.finalUrl} in ${((Date.now() - started) / 1000).toFixed(1)}s`);
console.log(`title: ${s.title}`);
console.log(`backgrounds: ${s.colors.background.slice(0, 5).map((c) => `${c.value} ${c.weight}`).join(", ")}`);
console.log(`text colors: ${s.colors.text.slice(0, 4).map((c) => `${c.value} ${c.weight}`).join(", ")}`);
console.log(`fonts: ${s.fonts.family.map((f) => `${f.value} ${f.weight}`).join(", ")}`);
console.log(`headings: ${s.fonts.headings.map((h) => `${h.tag} ${h.size}/${h.weight}`).join(", ")}`);
console.log(`radii: ${s.radii.slice(0, 4).map((r) => r.value).join(", ")}`);
console.log(`motion: ${s.motion.easing.slice(0, 3).map((e) => e.value).join(" | ")} / ${s.motion.duration.slice(0, 3).map((d) => d.value).join(", ")}`);
console.log(`css variables: ${Object.keys(s.cssVariables).length}, logo candidates: ${s.logoCandidates.length}, buttons: ${s.buttons.length}`);
console.log(`saved to ${dir}`);
