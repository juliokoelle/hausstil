import { test } from "node:test";
import assert from "node:assert/strict";
import { COST, HOST_DAILY_UNITS, charge, chargeLater, reserve } from "./spend.ts";
import type { Budgets, SpendState } from "./spend.ts";

const empty: SpendState = { day: "", total: 0, hosts: new Map() };
const noon = Date.parse("2026-11-29T12:00:00Z");
const DAY = 24 * 3600_000;
const owner = new Request("http://inherit.test/api/brands/acme.com/corrections", { method: "POST" });
const admin = new Request("http://inherit.test/api/brands/acme.com/corrections", { method: "POST", headers: { "x-inherit-admin": "1" } });
const why = (r: ReturnType<typeof reserve>) => (r.ok ? "ok" : r.error);

// The live budget is shared by the whole process; each test below spends on a day and a host of its own.
process.env.INHERIT_DAILY_OWNER_UNITS = "1000";
const fits = Math.floor(HOST_DAILY_UNITS / COST.guideline);

test("heavier actions cost more units", () => {
  assert.ok(COST.guideline > COST.ideas && COST.ideas > COST.touchpoints && COST.touchpoints > COST.inspect);
  assert.ok(COST.inspect > COST.refine && COST.refine > COST.correction && COST.apply === COST.correction);
});

test("each showroom has its own daily budget, and all owners together share one", () => {
  const budgets: Budgets = { host: 10, total: 15 };
  let s = empty;
  const take = (host: string, units: number) => {
    const r = reserve(s, host, units, noon, budgets);
    if (r.ok) s = r.state;
    return r;
  };
  assert.equal(why(take("a.com", COST.ideas)), "ok");
  assert.equal(why(take("a.com", COST.inspect)), "ok"); // 10 of 10
  assert.match(why(take("a.com", COST.correction)), /for this showroom is used up/);
  assert.equal(why(take("b.com", COST.inspect)), "ok"); // 13 of 15 in all
  assert.match(why(take("b.com", COST.inspect)), /for all showrooms is used up/);
  assert.equal(why(take("b.com", 2)), "ok"); // a refusal took nothing: exactly 15 still fits
});

test("the budgets start again the next day", () => {
  const budgets: Budgets = { host: 5, total: 5 };
  const first = reserve(empty, "a.com", 5, noon, budgets);
  assert.ok(first.ok);
  assert.match(why(reserve(first.state, "a.com", 1, noon, budgets)), /used up/);
  assert.equal(why(reserve(first.state, "a.com", 5, noon + DAY, budgets)), "ok");
});

test("the admin is never charged; past the budget an owner gets a 429 that says why", async () => {
  const at = noon + 10 * DAY;
  for (let i = 0; i < 10; i++) assert.equal(charge(admin, "c.com", "guideline", at), null);
  for (let i = 0; i < fits; i++) assert.equal(charge(owner, "c.com", "guideline", at), null);
  const refused = charge(owner, "c.com", "guideline", at);
  assert.equal(refused?.status, 429);
  assert.match(((await refused?.json()) as { error: string }).error, /budget for this showroom is used up/);
  assert.equal(charge(owner, "other.com", "guideline", at), null); // another showroom still has its own
});

test("a later charge is taken only when it is asked for", () => {
  const at = noon + 20 * DAY;
  const unused = chargeLater(owner, "d.com", "guideline", at);
  assert.equal(unused.refused(), null);
  for (let i = 0; i < fits; i++) assert.equal(chargeLater(owner, "d.com", "guideline", at).take(), true);
  const last = chargeLater(owner, "d.com", "guideline", at);
  assert.equal(last.take(), false);
  assert.equal(last.refused()?.status, 429);
});

test("every route counts against the same budget", async () => {
  // A second copy of the module, as a separately bundled route would load it.
  const other = (await import(new URL("./spend.ts?another-route", import.meta.url).href)) as typeof import("./spend.ts");
  const at = noon + 30 * DAY;
  for (let i = 0; i < fits; i++) assert.equal(charge(owner, "e.com", "guideline", at), null);
  assert.equal(other.charge(owner, "e.com", "guideline", at)?.status, 429);
});
