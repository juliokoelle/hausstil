import { test } from "node:test";
import assert from "node:assert/strict";
import { brandHostOf, gate } from "./gate.ts";

const pub = { private: false, ownerOk: false };
const mine = { private: true, ownerOk: true };
const theirs = { private: true, ownerOk: false };

test("the brand a path is about", () => {
  assert.equal(brandHostOf("/b/Qontext.ai"), "qontext.ai");
  assert.equal(brandHostOf("/api/brands/qontext.ai/file"), "qontext.ai");
  assert.equal(brandHostOf("/api/brands"), null);
  assert.equal(brandHostOf("/start"), null);
  assert.equal(brandHostOf("/b/%E0%A4%A"), null); // broken escapes are no brand
});

test("demo brands are open to read, closed to change", () => {
  assert.deepEqual(gate({ path: "/b/qontext.ai", method: "GET", admin: false, brand: pub }), { kind: "next", authorized: false });
  assert.deepEqual(gate({ path: "/api/brands/qontext.ai/corrections", method: "POST", admin: false, brand: pub }), { kind: "deny", status: 401 });
  assert.deepEqual(gate({ path: "/api/brands/qontext.ai/corrections", method: "POST", admin: true, brand: pub }), { kind: "next", authorized: true });
});

test("a private brand exists only for its owner and the admin", () => {
  assert.deepEqual(gate({ path: "/b/acme.com", method: "GET", admin: false, brand: theirs }), { kind: "private-page" });
  assert.deepEqual(gate({ path: "/api/brands/acme.com/file", method: "GET", admin: false, brand: theirs }), { kind: "deny", status: 404 });
  assert.deepEqual(gate({ path: "/api/brands/acme.com/comments", method: "POST", admin: false, brand: theirs }), { kind: "deny", status: 404 });
  assert.deepEqual(gate({ path: "/b/acme.com", method: "GET", admin: false, brand: mine }), { kind: "next", authorized: true });
  assert.deepEqual(gate({ path: "/api/brands/acme.com/mascot", method: "POST", admin: false, brand: mine }), { kind: "next", authorized: true });
  assert.deepEqual(gate({ path: "/b/acme.com", method: "GET", admin: true, brand: theirs }), { kind: "next", authorized: true });
});

test("an owner's key opens only that brand", () => {
  // The key belongs to acme.com; on a demo brand the visitor is just a visitor.
  assert.deepEqual(gate({ path: "/api/brands/qontext.ai/corrections", method: "POST", admin: false, brand: { private: false, ownerOk: true } }), { kind: "deny", status: 401 });
});

test("anyone may start a build or answer their own run; other writes need the code", () => {
  assert.equal(gate({ path: "/api/runs", method: "POST", admin: false, brand: null }).kind, "next");
  assert.equal(gate({ path: "/api/runs/0f8fad5b-d9cb-469f-a165-70867728950e/answer", method: "POST", admin: false, brand: null }).kind, "next");
  assert.equal(gate({ path: "/api/access", method: "POST", admin: false, brand: null }).kind, "next");
  assert.deepEqual(gate({ path: "/api/runs/x/answer", method: "POST", admin: false, brand: null }), { kind: "deny", status: 401 });
  assert.deepEqual(gate({ path: "/api/anything", method: "DELETE", admin: false, brand: null }), { kind: "deny", status: 401 });
});

test("anyone may add files to their own run and take them out again; the route checks whose run it is", () => {
  const sources = "/api/runs/0f8fad5b-d9cb-469f-a165-70867728950e/sources";
  assert.equal(gate({ path: sources, method: "POST", admin: false, brand: null }).kind, "next");
  assert.equal(gate({ path: sources, method: "DELETE", admin: false, brand: null }).kind, "next");
  for (const path of ["/api/runs/x/sources", `${sources}/extra`, "/api/runs/0f8fad5b-d9cb-469f-a165-70867728950e/sourcesx", "/api/brands/acme.com/sources"]) {
    assert.deepEqual(gate({ path, method: "POST", admin: false, brand: null }), { kind: "deny", status: 401 }, path);
  }
});
