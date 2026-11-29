import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { RunEvent } from "../../../../../lib/pipeline.ts";
import type { Run } from "../../../../../lib/runs.ts";

// The route's "@/" imports, resolved the way Next resolves them.
const src = pathToFileURL(`${path.resolve(import.meta.dirname, "../../../../..")}/`);
registerHooks({ resolve: (specifier, context, next) => next(specifier.startsWith("@/") ? new URL(specifier.slice(2), src).href : specifier, context) });
const { GET } = await import("./route.ts");
await import("@/lib/runs.ts");
const registry = (globalThis as unknown as { __hausstilRuns: Map<string, Run> }).__hausstilRuns;

const start: RunEvent = { type: "stage", stage: "look", status: "start" };
const look: RunEvent = { type: "stage", stage: "look", status: "done", ms: 1_000 };
const runOf = (id: string, finished: boolean): Run => ({ id, url: "https://acme.com/", events: [start, look], listeners: new Set(), finished, startedAt: Date.now() - 5_000 });
// The admin follows every run; a visitor's cookie is tested in src/lib/runs.test.ts.
const follow = (run: Run) => GET(new Request(`http://inherit.test/api/runs/${run.id}/events`, { headers: { "x-inherit-admin": "1" } }), { params: Promise.resolve({ id: run.id }) });

async function readAll(res: Response): Promise<string> {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text;
    text += decoder.decode(value, { stream: true });
  }
}
// The word that the past is over says how long the run has been going; that number is checked on its own.
const blocks = (text: string) => text.split("\n\n").filter(Boolean).map((b) => b.replace(/^event: replayed\ndata: (\{.*\})$/, (_, json: string) => {
  const { elapsedMs } = JSON.parse(json) as { elapsedMs: number };
  assert.ok(elapsedMs >= 5_000 && elapsedMs < 6_000, `elapsed ${elapsedMs}`);
  return "event: replayed";
}));

test("a follower gets the past, then the word that the past is over, then what happens live", async () => {
  const run = runOf("6f1c2b4e-7f0a-4c8e-9d1b-2a3c4d5e6f70", false);
  registry.set(run.id, run);
  const res = await follow(run);
  const reading = readAll(res);
  const done: RunEvent = { type: "done", host: "acme.com", version: "1.0", ms: 2_000 };
  for (const listener of [...run.listeners]) listener(done);
  assert.deepEqual(blocks(await reading), [`data: ${JSON.stringify(start)}`, `data: ${JSON.stringify(look)}`, "event: replayed", `data: ${JSON.stringify(done)}`]);
  assert.equal(run.listeners.size, 0);
  registry.delete(run.id);
});

test("a finished run is the past alone, with the word at its end", async () => {
  const run = runOf("6f1c2b4e-7f0a-4c8e-9d1b-2a3c4d5e6f71", true);
  registry.set(run.id, run);
  assert.deepEqual(blocks(await readAll(await follow(run))), [`data: ${JSON.stringify(start)}`, `data: ${JSON.stringify(look)}`, "event: replayed"]);
  registry.delete(run.id);
});
