import { test } from "node:test";
import assert from "node:assert/strict";
import { hasAccess, recordMiss, sameText, sha256, tooManyMisses } from "./access.ts";

const env = process.env as Record<string, string | undefined>;

test("without a code everything is open", async () => {
  delete process.env.INHERIT_ACCESS_CODE;
  assert.equal(await hasAccess(undefined, null), true);
});

test("a production server without a code opens to nobody", async () => {
  delete process.env.INHERIT_ACCESS_CODE;
  const before = env.NODE_ENV;
  env.NODE_ENV = "production";
  try {
    assert.equal(await hasAccess(undefined, null), false);
    assert.equal(await hasAccess("anything", "anything"), false);
  } finally {
    if (before === undefined) delete env.NODE_ENV;
    else env.NODE_ENV = before;
  }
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
  assert.equal(tooManyMisses("", Date.now() + 61_000), false);
  delete process.env.INHERIT_ACCESS_CODE;
});

// Last, because it counts misses at times after the other tests.
test("one client's wrong codes lock out only that client, until all clients together pass the backstop", async () => {
  process.env.INHERIT_ACCESS_CODE = "testtesttest";
  for (let i = 0; i < 30; i++) assert.equal(await hasAccess(undefined, `wrong-${i}`, "203.0.113.7"), false);
  assert.equal(await hasAccess(undefined, "testtesttest", "203.0.113.7"), false);
  assert.equal(await hasAccess(undefined, "testtesttest", "198.51.100.4"), true); // the admin elsewhere still gets in

  const later = Date.now() + 10 * 60_000;
  for (let i = 0; i < 99; i++) recordMiss(`10.0.${i}.1`, later);
  assert.equal(tooManyMisses("198.51.100.4", later), false);
  recordMiss("10.0.200.1", later);
  assert.equal(tooManyMisses("198.51.100.4", later), true); // a hundred in a minute from many clients stop everyone
  assert.equal(tooManyMisses("198.51.100.4", later + 61_000), false);
  delete process.env.INHERIT_ACCESS_CODE;
});
