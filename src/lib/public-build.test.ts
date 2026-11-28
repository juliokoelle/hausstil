import { test } from "node:test";
import assert from "node:assert/strict";
import { maskLink, recallLink, rememberLink, startUrl } from "./public-build.ts";

// localStorage as a browser hands it out: working, switched off (null), blocked (the getter throws), or full.
function withStorage(storage: () => unknown, run: () => void) {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get: storage });
  try {
    run();
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete (globalThis as { localStorage?: unknown }).localStorage;
  }
}

function fakeStorage({ full = false } = {}) {
  const items = new Map<string, string>();
  return {
    items,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (full) throw new DOMException("The quota has been exceeded.", "QuotaExceededError");
      items.set(key, value);
    },
  };
}

test("the page shows where a private link leads, never its key", () => {
  const link = "https://inherit.example/b/acme.com?key=Zm9vYmFyYmF6cXV4";
  assert.equal(maskLink(link), "inherit.example/b/acme.com?key=••••");
  assert.ok(!maskLink(link).includes("Zm9vYmFyYmF6cXV4"));
  assert.equal(maskLink("http://localhost:3020/b/acme.com?v=2&key=abc#top"), "localhost:3020/b/acme.com?v=2&key=••••#top");
  assert.equal(maskLink("/b/acme.com?key=abc"), "/b/acme.com?key=••••");
  assert.equal(maskLink("https://inherit.example/b/key=acme.com"), "inherit.example/b/key=acme.com"); // only the parameter is a key
});

test("a working storage keeps the link for the run page and the showroom", () => {
  const storage = fakeStorage();
  withStorage(() => storage, () => {
    rememberLink(["run_ok", "brand_ok"], "https://inherit.example/b/acme.com?key=abc");
    assert.equal(storage.items.get("run_ok"), "https://inherit.example/b/acme.com?key=abc");
    assert.equal(storage.items.get("brand_ok"), "https://inherit.example/b/acme.com?key=abc");
    assert.equal(recallLink("run_ok"), "https://inherit.example/b/acme.com?key=abc");
    assert.equal(recallLink("never_kept"), null);
  });
  // Kept from an earlier visit: storage is read, not only memory.
  withStorage(() => ({ getItem: (key: string) => (key === "run_earlier" ? "https://inherit.example/b/x.com?key=1" : null), setItem: () => {} }), () => {
    assert.equal(recallLink("run_earlier"), "https://inherit.example/b/x.com?key=1");
  });
});

test("without usable storage nothing throws and the run page still gets the link", () => {
  const browsers: [string, () => unknown][] = [
    ["switched off", () => null],
    ["blocked", () => { throw new DOMException("The operation is insecure.", "SecurityError"); }],
    ["full", () => fakeStorage({ full: true })],
  ];
  for (const [name, storage] of browsers) {
    withStorage(storage, () => {
      assert.doesNotThrow(() => rememberLink([`run_${name}`, `brand_${name}`], `https://inherit.example/b/${name}.com?key=abc`), name);
      assert.equal(recallLink(`run_${name}`), `https://inherit.example/b/${name}.com?key=abc`, name);
      assert.equal(recallLink(`brand_${name}`), `https://inherit.example/b/${name}.com?key=abc`, name);
      assert.equal(recallLink(`unknown_${name}`), null, name);
    });
  }
});

test("the start page takes the url it was sent with, as typed", () => {
  assert.equal(startUrl(" raycast.com "), "raycast.com");
  assert.equal(startUrl("https://raycast.com/pricing"), "https://raycast.com/pricing");
  assert.equal(startUrl(undefined), "");
  assert.equal(startUrl(["a.com", "b.com"]), ""); // ?url= twice is not something the front page sends
  assert.equal(startUrl("   "), "");
  assert.equal(startUrl(`${"a".repeat(297)}.io`), `${"a".repeat(297)}.io`);
  assert.equal(startUrl(`${"a".repeat(298)}.io`), "");
});
