import { test } from "node:test";
import assert from "node:assert/strict";
import { hasAccess, sameText, sha256, tooManyMisses } from "./access.ts";

test("without a code everything is open", async () => {
  delete process.env.INHERIT_ACCESS_CODE;
  assert.equal(await hasAccess(undefined, null), true);
});

test("with a code, only its hash in the cookie or the code in the header opens", async () => {
  process.env.INHERIT_ACCESS_CODE = "testtesttest";
  assert.equal(await hasAccess(undefined, null), false);
  assert.equal(await hasAccess(await sha256("testtesttest"), null), true);
  assert.equal(await hasAccess("testtesttest", null), false); // the raw code is not a valid cookie
  assert.equal(await hasAccess(undefined, "testtesttest"), true);
  assert.equal(await hasAccess(await sha256("wrong"), "wrong"), false);
  delete process.env.INHERIT_ACCESS_CODE;
});

test("text comparison is exact", () => {
  assert.equal(sameText("abc", "abc"), true);
  assert.equal(sameText("abc", "abd"), false);
  assert.equal(sameText("abc", "abcd"), false);
});

test("after 30 wrong codes a minute, guesses are refused but the cookie still opens", async () => {
  process.env.INHERIT_ACCESS_CODE = "testtesttest";
  for (let i = 0; i < 30; i++) assert.equal(await hasAccess(undefined, `wrong-${i}`), false);
  assert.equal(tooManyMisses(), true);
  assert.equal(await hasAccess(undefined, "testtesttest"), false); // even the right code waits
  assert.equal(await hasAccess(await sha256("testtesttest"), null), true);
  assert.equal(tooManyMisses(Date.now() + 61_000), false);
  delete process.env.INHERIT_ACCESS_CODE;
});
