import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createOwner, ownerCookie, readOwner } from "../../../lib/owners.ts";

// The route's "@/" imports, resolved the way Next resolves them.
const src = pathToFileURL(`${path.resolve(import.meta.dirname, "../../..")}/`);
registerHooks({ resolve: (specifier, context, next) => next(specifier.startsWith("@/") ? new URL(specifier.slice(2), src).href : specifier, context) });

// Every request here is refused before a build could start: no public build is left today, and none comes from the admin.
process.env.INHERIT_DAILY_RUNS = "0";
for (const name of ["GEMINI_API_KEY", "TAVILY_API_KEY", "F13_API_KEY"]) delete process.env[name];
process.chdir(await mkdtemp(path.join(tmpdir(), "inherit-runs-")));
const { POST } = await import("./route.ts");

// Hosts are public address literals: they need no DNS lookup, and since every build is refused, nothing is ever sent to them.
const post = (host: string, headers: Record<string, string> = {}, person: Record<string, string> = {}) =>
  POST(new Request("http://inherit.test/api/runs", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify({ url: `http://${host}`, firstName: "Ada", lastName: "Lovelace", email: "ada@example.com", ...person }),
  }));
const ada = { firstName: "Ada", lastName: "Lovelace", email: "ada@example.com" };
const exists = { error: "This company already has a showroom.", exists: true };

test("a stranger can neither start nor strip an unfinished private brand", async () => {
  const host = "93.184.215.10";
  const { owner } = await createOwner(host, ada);
  const res = await post(host, {}, { email: "stranger@example.com" });
  assert.equal(res.status, 409);
  assert.deepEqual(await res.json(), exists); // the same answer as for a finished private brand
  assert.deepEqual(await readOwner(host), owner);
});

test("the owner's cookie starts their unfinished brand again, and a refusal leaves the owner as it was", async () => {
  const host = "93.184.215.11";
  const { owner, key } = await createOwner(host, ada);
  const res = await post(host, { cookie: `${ownerCookie(host)}=${key}` });
  assert.equal(res.status, 429); // past the owner check, stopped by the limits
  assert.deepEqual(await readOwner(host), owner);
  // What the owner file holds (and old cookies held) is no key.
  assert.equal((await post(host, { cookie: `${ownerCookie(host)}=${owner.keyHash}` })).status, 409);
});

test("a finished brand is refused; its owner gets the way back in, without the key", async () => {
  const mine = "93.184.215.12";
  const demo = "93.184.215.13";
  const { key } = await createOwner(mine, ada);
  for (const host of [mine, demo]) {
    await mkdir(path.join("data", "context", host), { recursive: true });
    await writeFile(path.join("data", "context", host, "brand.json"), "{}");
  }
  assert.deepEqual(await (await post(mine, { cookie: `${ownerCookie(mine)}=${key}` })).json(), { ...exists, showroom: `/b/${mine}` });
  assert.deepEqual(await (await post(mine)).json(), exists);
  assert.deepEqual(await (await post(demo)).json(), { ...exists, showroom: `/b/${demo}` });
});

test("parallel requests pass the busy check one at a time, and every way out lets go of it", async () => {
  const host = "93.184.215.14";
  const results = await Promise.all(Array.from({ length: 10 }, () => post(host)));
  const bodies = (await Promise.all(results.map((r) => r.json()))) as { busy?: boolean }[];
  const busy = results.filter((r, i) => r.status === 409 && bodies[i].busy).length;
  assert.ok(busy >= 1, "a request that arrives while another one is starting waits its turn");
  assert.equal(busy + results.filter((r) => r.status === 429).length, results.length);
  assert.equal(await readOwner(host), null); // nobody got as far as owning it
  assert.equal((await post(host, {}, { firstName: "" })).status, 400);
  assert.equal((await post(host)).status, 429); // not busy: the refusals above released the check
});
