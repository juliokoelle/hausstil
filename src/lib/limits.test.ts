import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { checkLimit, clientOf, loadLimits, recordRun } from "./limits.ts";

const empty = { day: "", runs: 0, emails: {}, clients: {} };
const noon = Date.parse("2026-11-29T12:00:00Z");

test("builds per day are capped and the count starts again the next day", () => {
  let s = empty;
  for (let i = 0; i < 3; i++) s = recordRun(s, { email: `p${i}@x.co`, client: `198.51.100.${i}` }, noon);
  assert.equal(checkLimit(s, { email: "new@x.co", client: "198.51.100.9" }, noon, 3).ok, false);
  assert.equal(checkLimit(s, { email: "new@x.co", client: "198.51.100.9" }, noon + 24 * 3600_000, 3).ok, true);
});

test("one email starts one build per half hour", () => {
  const s = recordRun(empty, { email: "a@x.co", client: "198.51.100.1" }, noon);
  assert.equal(checkLimit(s, { email: "a@x.co", client: "198.51.100.2" }, noon + 10 * 60_000, 20).ok, false);
  assert.equal(checkLimit(s, { email: "a@x.co", client: "198.51.100.2" }, noon + 31 * 60_000, 20).ok, true);
  assert.equal(checkLimit(s, { email: "b@x.co", client: "198.51.100.2" }, noon + 60_000, 20).ok, true);
  assert.ok(!JSON.stringify(s).includes("a@x.co")); // emails are kept only as hashes
  assert.ok(!JSON.stringify(s).includes("198.51.100.1")); // and so are addresses
});

test("one client starts a few builds a day, whatever emails it types", () => {
  let s = empty;
  for (let i = 0; i < 3; i++) s = recordRun(s, { email: `bot${i}@x.co`, client: "203.0.113.7" }, noon + i * 3600_000);
  const later = noon + 5 * 3600_000;
  const refused = checkLimit(s, { email: "bot9@x.co", client: "203.0.113.7" }, later, 20, 3);
  assert.equal(refused.ok, false);
  assert.match((refused as { error: string }).error, /connection/);
  assert.equal(checkLimit(s, { email: "jane@company.com", client: "198.51.100.4" }, later, 20, 3).ok, true);
  assert.equal(checkLimit(s, { email: "bot9@x.co", client: "203.0.113.7" }, noon + 24 * 3600_000, 20, 3).ok, true);
});

test("the client is the address Traefik saw, and IPv6 counts by its /64", () => {
  const of = (h: Record<string, string>) => clientOf(new Headers(h));
  assert.equal(of({ "x-real-ip": "203.0.113.7", "x-forwarded-for": "1.1.1.1, 203.0.113.7" }), "203.0.113.7");
  // The first entries of X-Forwarded-For are the client's own words; the last one is what the proxy added.
  assert.equal(of({ "x-forwarded-for": "6.6.6.6, 203.0.113.7" }), "203.0.113.7");
  assert.equal(of({ "x-forwarded-for": "::ffff:203.0.113.7" }), "203.0.113.7");
  assert.equal(of({ "x-real-ip": "2001:db8:1:2:aaaa::1" }), "2001:0db8:0001:0002::/64");
  assert.equal(of({ "x-real-ip": "2001:DB8:1:2:bbbb:cccc:dddd:eeee" }), "2001:0db8:0001:0002::/64");
  assert.equal(of({ "x-real-ip": "2001:db8::1" }), "2001:0db8:0000:0000::/64");
  assert.equal(of({ "x-real-ip": "1:2::3:4:5:1.2.3.4" }), "0001:0002:0000:0003::/64");
  assert.equal(of({ "x-real-ip": "::1" }), "0000:0000:0000:0000::/64");
  assert.notEqual(of({ "x-real-ip": "2001:db8:1:3::1" }), of({ "x-real-ip": "2001:db8:1:2::1" }));
  assert.equal(of({}), "unknown");
  assert.equal(of({ "x-real-ip": "not an address" }), "unknown");
});

test("a limits file from before the per-client count still loads", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "inherit-limits-"));
  const cwd = process.cwd();
  process.chdir(root);
  try {
    await mkdir("data");
    await writeFile(path.join("data", "limits.json"), JSON.stringify({ day: "2026-11-29", runs: 2, emails: {} }));
    const s = await loadLimits();
    assert.deepEqual(s, { day: "2026-11-29", runs: 2, emails: {}, clients: {} });
    assert.equal(checkLimit(s, { email: "a@x.co", client: "203.0.113.7" }, noon, 20, 3).ok, true);
  } finally {
    process.chdir(cwd);
  }
});
