import { test } from "node:test";
import assert from "node:assert/strict";
import { BrandStore } from "./db.ts";
import { BrandSchema } from "../brand/schema.ts";
import type { Brand } from "../brand/schema.ts";
import { sampleBrand } from "../brand/fixture.ts";

// Before slugFor, a slug was the first DNS label: acme.com and acme.example.net both got "acme".
const built = (url: string, slug = "acme"): Brand => ({ ...structuredClone(sampleBrand), identity: { ...sampleBrand.identity, slug, sourceUrl: url } });

test("two hosts under one slug each see only their own versions", () => {
  const store = new BrandStore(":memory:");
  store.saveNewVersion(built("https://acme.com/"));
  store.saveNewVersion(built("https://acme.example.net/"));
  store.saveNewVersion(built("https://www.acme.com/"));
  assert.deepEqual(store.versions("acme", "acme.com").map((v) => v.version), ["1.2", "1.0"]);
  assert.deepEqual(store.versions("acme", "acme.example.net").map((v) => v.version), ["1.1"]);
  assert.deepEqual(store.versions("acme").map((v) => v.version), ["1.2", "1.1", "1.0"]);
  store.close();
});

test("a host keeps its first label as slug until another host holds it", () => {
  const store = new BrandStore(":memory:");
  assert.equal(store.slugFor("acme.com", "acme"), "acme");
  store.saveNewVersion(built("https://acme.com/"));
  assert.equal(store.slugFor("acme.com", "acme"), "acme", "a rebuild stays in its own history");
  const other = store.slugFor("acme.example.net", "acme");
  assert.match(other, /^acme-[0-9a-f]{8}$/);
  assert.ok(BrandSchema.shape.identity.shape.slug.safeParse(other).success);
  store.saveNewVersion(built("https://acme.example.net/", other));
  assert.equal(store.slugFor("acme.example.net", "acme"), other, "and so does the other host");
  assert.deepEqual(store.versions("acme").map((v) => v.version), ["1.0"]);
  store.close();
});

test("a host named after another host's slug cannot take it away", () => {
  const store = new BrandStore(":memory:");
  store.saveNewVersion(built("https://acme.attacker.example/"));
  const second = store.slugFor("acme.com", "acme");
  // Someone builds a host whose first label is exactly the slug acme.com would get next.
  store.saveNewVersion(built(`https://${second}.attacker.example/`, second));
  const third = store.slugFor("acme.com", "acme");
  assert.match(third, /^acme-[0-9a-f]{64}$/);
  assert.ok(BrandSchema.shape.identity.shape.slug.safeParse(third).success);
  store.close();
});

test("flattening a host forgets only its own versions, and nothing if the new one cannot be stored", () => {
  const store = new BrandStore(":memory:");
  store.saveNewVersion(built("https://acme.com/"));
  store.saveNewVersion(built("https://acme.example.net/"));
  store.saveNewVersion(built("https://acme.com/"));
  const first = (url: string): Brand => ({ ...built(url), version: "1.0", parentVersion: null });
  store.flatten("acme.com", first("https://acme.com/"));
  assert.deepEqual(store.versions("acme", "acme.com").map((v) => v.version), ["1.0"]);
  assert.deepEqual(store.versions("acme", "acme.example.net").map((v) => v.version), ["1.1"]);
  // v1.0 under "acme" is acme.com's: the other host cannot become v1.0 there, so it keeps its history.
  assert.throws(() => store.flatten("acme.example.net", first("https://acme.example.net/")));
  assert.deepEqual(store.versions("acme", "acme.example.net").map((v) => v.version), ["1.1"]);
  store.close();
});
