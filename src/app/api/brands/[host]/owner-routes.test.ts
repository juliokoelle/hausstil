import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { sampleBrand } from "../../../../lib/brand/fixture.ts";
import type { Brand } from "../../../../lib/brand/schema.ts";
import type { CompanyContext } from "../../../../lib/context/schema.ts";
import { BrandStore } from "../../../../lib/store/db.ts";
import { lockBrand } from "../../../../lib/brand-lock.ts";

// The routes' "@/" imports, resolved the way Next resolves them.
const src = pathToFileURL(`${path.resolve(import.meta.dirname, "../../../..")}/`);
registerHooks({ resolve: (specifier, context, next) => next(specifier.startsWith("@/") ? new URL(specifier.slice(2), src).href : specifier, context) });

// Nothing here may reach a paid model: there are no keys, and no request leaves the process.
for (const name of ["GEMINI_API_KEY", "TAVILY_API_KEY", "F13_API_KEY"]) delete process.env[name];
globalThis.fetch = (async () => {
  throw new Error("offline");
}) as typeof fetch;
// No owner budget is left today, so an owner's paid action is refused before its model is called.
process.env.INHERIT_DAILY_OWNER_UNITS = "0";
process.chdir(await mkdtemp(path.join(tmpdir(), "inherit-owner-routes-")));

const fact = (text: string) => ({ text, source: "https://acme.com/", confidence: 1 });
const company: CompanyContext = {
  overview: { whatTheyDo: fact("Roasts coffee"), category: fact("Coffee"), mission: null, founded: null, headquarters: null, stage: null },
  products: [],
  pricing: { model: null, plans: [] },
  customers: { idealCustomer: fact("Commuters"), named: [], proofPoints: [] },
  positioning: { differentiators: [], competitors: [], outsideView: [] },
  people: [],
  messaging: { pillars: [], wordsTheyUse: [], wordsTheyAvoid: [], claims: [] },
  openQuestions: [],
};

// Two hosts with the same first label: the old slug rule filed both under "acme".
const built = (host: string, version: string): Brand => ({ ...sampleBrand, identity: { ...sampleBrand.identity, slug: "acme", name: host, sourceUrl: `https://${host}/` }, version, parentVersion: version === "1.0" ? null : "1.0" });

async function repo(host: string, brand: Brand) {
  const dir = path.join("data", "context", host);
  for (const sub of ["brand", "company", "skills/on-brand"]) await mkdir(path.join(dir, sub), { recursive: true });
  await writeFile(path.join(dir, "brand.json"), JSON.stringify(brand));
  await writeFile(path.join(dir, "company.json"), JSON.stringify(company));
}

const store = new BrandStore(path.join("data", "hausstil.sqlite"));
store.insert(built("acme.com", "1.0"));
store.insert(built("acme.example.net", "1.1"));
store.close();
await repo("acme.com", built("acme.com", "1.0"));
await repo("acme.example.net", built("acme.example.net", "1.1"));
const commentId = "0f8fad5b-d9cb-469f-a165-70867728950e";
await writeFile(path.join("data", "context", "acme.com", "brand", "comments.json"), JSON.stringify([{ id: commentId, section: "Voice", text: "Warmer", createdAt: "2026-11-29T10:00:00.000Z", status: "open" }]));

const { POST: restore } = await import("./versions/route.ts");
const { POST: correct } = await import("./corrections/route.ts");
const { POST: studio } = await import("./mascot/route.ts");
const { POST: comments } = await import("./comments/route.ts");
const { POST: inspect } = await import("./inspect/route.ts");
const { GET: guideline } = await import("./guideline/route.ts");
const { GET: touchpoints } = await import("./touchpoints/route.ts");

type Handler = (request: Request, context: { params: Promise<{ host: string }> }) => Promise<Response>;
const OWNER = { "x-inherit-authorized": "1" };
const ADMIN = { "x-inherit-authorized": "1", "x-inherit-admin": "1" };
const post = (handler: Handler, host: string, body: unknown, headers: Record<string, string> = OWNER) =>
  handler(new Request(`http://inherit.test/api/brands/${host}`, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) }), { params: Promise.resolve({ host }) });
const get = (handler: Handler, host: string, headers: Record<string, string> = OWNER) =>
  handler(new Request(`http://inherit.test/api/brands/${host}`, { headers }), { params: Promise.resolve({ host }) });
const brandOf = async (host: string) => JSON.parse(await readFile(path.join("data", "context", host, "brand.json"), "utf8")) as Brand;

test("a version restores only into the host it was built from", async () => {
  const stranger = await post(restore, "acme.example.net", { version: "1.0" });
  assert.equal(stranger.status, 404);
  assert.equal((await brandOf("acme.example.net")).identity.sourceUrl, "https://acme.example.net/");
  const own = await post(restore, "acme.com", { version: "1.0" });
  assert.equal(own.status, 200);
  assert.equal((await brandOf("acme.com")).identity.sourceUrl, "https://acme.com/");
});

test("a change to a brand waits for no other change to it, the admin's included", async () => {
  const release = lockBrand("acme.com");
  assert.ok(release);
  try {
    const changes: [Handler, unknown][] = [[restore, { version: "1.0" }], [correct, { instruction: "Warmer" }], [studio, { action: "use", id: "r1-1" }], [comments, { action: "apply", id: commentId }]];
    for (const [handler, body] of changes) {
      const res = await post(handler, "acme.com", body, ADMIN);
      assert.equal(res.status, 409);
      assert.match(((await res.json()) as { error: string }).error, /Another change to this brand/);
    }
    // New mascot ideas save no version, and other brands are not held up.
    assert.equal((await post(studio, "acme.com", { action: "ideas" })).status, 429);
    assert.equal((await post(restore, "acme.example.net", { version: "1.1" })).status, 200);
  } finally {
    release();
  }
});

test("past the budget an owner is refused before any model is called; the admin is never charged", async () => {
  const paid: [Handler, unknown][] = [[correct, { instruction: "Warmer" }], [studio, { action: "ideas" }], [studio, { action: "refine", id: "r1-1", note: "Smile" }], [inspect, { draft: "Hello there" }], [comments, { action: "apply", id: commentId }]];
  for (const [handler, body] of paid) {
    const res = await post(handler, "acme.com", body);
    assert.equal(res.status, 429);
    assert.match(((await res.json()) as { error: string }).error, /AI budget/);
  }
  const open = JSON.parse(await readFile(path.join("data", "context", "acme.com", "brand", "comments.json"), "utf8")) as { status: string }[];
  assert.equal(open[0].status, "open");
  // The admin goes past the empty budget to the model itself, which has no key here.
  const admin = await post(correct, "acme.com", { instruction: "Warmer" }, ADMIN);
  assert.equal(admin.status, 500);
  assert.match(((await admin.json()) as { error: string }).error, /GEMINI_API_KEY/);
});

test("past the budget the stored guideline and touchpoints stay; with none stored the answer says why", async () => {
  const guide = { key: "older", version: "1.0", generatedAt: "", guideline: { core: { claim: "Early cups" } }, concept: null, states: [] };
  const copy = { hero: { headline: "Early cups" }, key: "older", version: "1.0", check: { verdict: "on-brand", fit: 90, summary: "" } };
  await writeFile(path.join("data", "context", "acme.com", "brand", "guideline.json"), JSON.stringify(guide));
  await writeFile(path.join("data", "context", "acme.com", "brand", "touchpoints.json"), JSON.stringify(copy));
  assert.deepEqual(await (await get(guideline, "acme.com")).json(), guide);
  assert.deepEqual(await (await get(touchpoints, "acme.com")).json(), copy);
  for (const handler of [guideline, touchpoints]) {
    const none = await get(handler, "acme.example.net");
    assert.equal(none.status, 429);
    assert.match(((await none.json()) as { error: string }).error, /AI budget/);
    // A visitor never starts a rewrite: without a stored copy there is nothing to show, as before.
    assert.equal((await get(handler, "acme.example.net", {})).status, 500);
  }
});
