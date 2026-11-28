import { test } from "node:test";
import assert from "node:assert/strict";
import { parseChanges, validHost } from "./repo.ts";

test("changes.md entries become version, correction and summary", () => {
  const md = `# Changes\n\nEvery correction becomes a rule and a new version.\n\n## v1.7 · 2026-11-28 19:02\n\n- Correction: "warmer"\n- Neutrals moved toward a warm grey.\n\n## v1.8 · 2026-11-28 19:05\n\n- Correction: "never use pure black"\n- Text now uses ink #1f232b.\n`;
  assert.deepEqual(parseChanges(md), [
    { version: "1.7", instruction: "warmer", summary: "Neutrals moved toward a warm grey." },
    { version: "1.8", instruction: "never use pure black", summary: "Text now uses ink #1f232b." },
  ]);
});

test("hosts that could escape the data folder are refused", () => {
  assert.equal(validHost("qontext.ai"), true);
  assert.equal(validHost("../etc"), false);
  assert.equal(validHost("a/b"), false);
});
