import { test } from "node:test";
import assert from "node:assert/strict";
import { lockBrand } from "./brand-lock.ts";

test("one change per brand at a time; other brands are not held up", () => {
  const release = lockBrand("acme.com");
  assert.ok(release);
  assert.equal(lockBrand("acme.com"), null);
  const other = lockBrand("other.com");
  assert.ok(other);
  other();
  release();
  const again = lockBrand("acme.com");
  assert.ok(again);
  again();
});

test("letting go twice does not free a lock someone else has taken since", () => {
  const first = lockBrand("twice.com");
  assert.ok(first);
  first();
  const second = lockBrand("twice.com");
  assert.ok(second);
  first();
  assert.equal(lockBrand("twice.com"), null);
  second();
});

test("every route sees the same lock", async () => {
  // A second copy of the module, as a separately bundled route would load it.
  const other = (await import(new URL("./brand-lock.ts?another-route", import.meta.url).href)) as typeof import("./brand-lock.ts");
  const release = lockBrand("shared.com");
  assert.ok(release);
  assert.equal(other.lockBrand("shared.com"), null);
  release();
  const theirs = other.lockBrand("shared.com");
  assert.ok(theirs);
  theirs();
});
