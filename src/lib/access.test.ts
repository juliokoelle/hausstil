import { test } from "node:test";
import assert from "node:assert/strict";
import { hasAccess, sameText, sha256 } from "./access.ts";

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
