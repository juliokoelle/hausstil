import { test } from "node:test";
import assert from "node:assert/strict";
import { BrandStore, compareVersions } from "./db.ts";
import { sampleBrand } from "../brand/fixture.ts";

test("versions compare numerically", () => {
  assert.ok(compareVersions("1.10", "1.9") > 0);
});

test("saving changes creates new versions and keeps the old ones", () => {
  const store = new BrandStore(":memory:");
  store.insert(sampleBrand);
  const changed = structuredClone(sampleBrand);
  changed.voice.dont.push("Puns about beans");
  const v11 = store.saveNewVersion(changed);
  assert.equal(v11.version, "1.1");
  assert.equal(v11.parentVersion, "1.0");
  assert.equal(store.latest("lumen-coffee")?.voice.dont.length, 3);
  assert.equal(store.get("lumen-coffee", "1.0")?.voice.dont.length, 2);
  assert.deepEqual(store.versions("lumen-coffee").map((v) => v.version), ["1.1", "1.0"]);
  store.close();
});

test("invalid brands are rejected", () => {
  const store = new BrandStore(":memory:");
  const broken = structuredClone(sampleBrand);
  broken.tokens.colors[0].hex = "red";
  assert.throws(() => store.insert(broken));
  store.close();
});
