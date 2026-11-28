import { test } from "node:test";
import assert from "node:assert/strict";
import { checkLimit, recordRun } from "./limits.ts";

const empty = { day: "", runs: 0, emails: {} };
const noon = Date.parse("2026-11-29T12:00:00Z");

test("builds per day are capped and the count starts again the next day", () => {
  let s = empty;
  for (let i = 0; i < 3; i++) s = recordRun(s, `p${i}@x.co`, noon);
  assert.equal(checkLimit(s, "new@x.co", noon, 3).ok, false);
  assert.equal(checkLimit(s, "new@x.co", noon + 24 * 3600_000, 3).ok, true);
});

test("one email starts one build per half hour", () => {
  const s = recordRun(empty, "a@x.co", noon);
  assert.equal(checkLimit(s, "a@x.co", noon + 10 * 60_000, 20).ok, false);
  assert.equal(checkLimit(s, "a@x.co", noon + 31 * 60_000, 20).ok, true);
  assert.equal(checkLimit(s, "b@x.co", noon + 60_000, 20).ok, true);
  assert.ok(!JSON.stringify(s).includes("a@x.co")); // emails are kept only as hashes
});
