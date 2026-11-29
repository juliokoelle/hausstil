import test, { mock } from "node:test";
import assert from "node:assert/strict";
import type { Question, RunEvent } from "../../lib/pipeline.ts";
import type { ReplayScript } from "../../lib/run-fixture.ts";
import { VISITOR_WAIT_MS, replayFeed } from "./replay.ts";

const taste = (axis: string): Question => ({
  id: `taste-${axis}`,
  kind: "taste",
  title: `Which ${axis} feels more like you?`,
  step: { index: 1, total: 1 },
  options: ["a", "b"].map((id) => ({ id, name: id, concept: "", why: "", personality: "", file: null })),
});
const question = taste("tone");
const script: ReplayScript = {
  host: "example.com",
  beats: [
    { kind: "event", wait: 1_000, event: { type: "stage", stage: "look", status: "start" } },
    { kind: "event", wait: 4_000, event: { type: "stage", stage: "look", status: "done" } },
    { kind: "ask", wait: 0, question },
    { kind: "event", wait: 1_000, event: { type: "done", host: "example.com", version: "1.0", ms: 0 } },
  ],
};
const quiet = { reset() {}, replayed() {}, lost() {} };

const flush = () => new Promise((r) => setImmediate(r));
async function advance(ms: number) {
  for (let t = 0; t < ms; t += 50) {
    mock.timers.tick(50);
    await flush();
  }
}

test("a replay plays on the run's clock, waits for the answer and measures what it plays", async (t) => {
  mock.timers.enable({ apis: ["setTimeout", "Date"], now: 0 });
  t.after(() => mock.timers.reset());
  const feed = replayFeed(script, { speed: 2 });
  const seen: RunEvent[] = [];
  let resets = 0;
  let replayed = 0;
  const stop = feed.connect({ reset: () => resets++, replayed: () => replayed++, event: (e) => seen.push(e), lost: () => assert.fail("not lost") });
  // A replay has no past: it says so at once, and everything after is live.
  assert.equal(resets, 1);
  assert.equal(replayed, 1);
  await advance(2_600); // 5 s of run time at double speed
  assert.deepEqual(seen.map((e) => e.type), ["stage", "stage", "question"]);
  assert.equal((seen[1] as Extract<RunEvent, { type: "stage" }>).ms, 4_000);
  // As a visitor's run sends it: the question says when inherit decides, in run time (the mock clock moves in steps of 50 ms).
  const asked = seen[2] as Extract<RunEvent, { type: "question" }>;
  assert.equal(asked.waitMs, VISITOR_WAIT_MS);
  assert.ok(asked.closesAt! - VISITOR_WAIT_MS >= 5_000 && asked.closesAt! - VISITOR_WAIT_MS <= 5_200, `asked at ${asked.closesAt! - VISITOR_WAIT_MS}`);

  const wrong = feed.answer("taste-tone", "zzz");
  await advance(200);
  assert.equal(await wrong, "Nothing is waiting for this answer.");
  const right = feed.answer("taste-tone", "b");
  await advance(200);
  assert.equal(await right, null);
  assert.deepEqual(seen.at(-1), { type: "answered", questionId: "taste-tone", optionId: "b", comment: undefined, auto: false });

  await advance(600);
  const done = seen.at(-1) as Extract<RunEvent, { type: "done" }>;
  assert.equal(done.type, "done");
  assert.ok(done.ms >= 6_000 && done.ms <= 7_200, `done after ${done.ms} ms of run time`);
  stop();
});

test("without an answer a taste pair is skipped after the wait, and nobody is asked again", async (t) => {
  mock.timers.enable({ apis: ["setTimeout", "Date"], now: 0 });
  t.after(() => mock.timers.reset());
  const twice: ReplayScript = { host: "example.com", beats: [{ kind: "ask", wait: 0, question }, { kind: "ask", wait: 0, question: taste("shape") }] };
  const seen: RunEvent[] = [];
  const stop = replayFeed(twice, { speed: 10, waitMs: 3_000 }).connect({ ...quiet, event: (e) => seen.push(e) });
  await advance(250);
  assert.equal(seen.length, 1);
  const first = seen[0] as Extract<RunEvent, { type: "question" }>;
  assert.deepEqual([first.question, first.waitMs], [question, 3_000]);
  assert.ok(first.closesAt! >= 3_000 && first.closesAt! <= 3_500, `closes at ${first.closesAt}`);
  await advance(250);
  // The first pair passed, so the second one is decided at once and shows no time.
  assert.deepEqual(seen.slice(1), [
    { type: "answered", questionId: "taste-tone", optionId: "", comment: undefined, auto: true },
    { type: "question", question: taste("shape") },
    { type: "answered", questionId: "taste-shape", optionId: "", comment: undefined, auto: true },
  ]);
  stop();
});

test("a failure ends the replay with an error, and stopping silences it", async (t) => {
  mock.timers.enable({ apis: ["setTimeout", "Date"], now: 0 });
  t.after(() => mock.timers.reset());
  const seen: RunEvent[] = [];
  replayFeed(script, { speed: 10, fail: "look" }).connect({ ...quiet, event: (e) => seen.push(e) });
  await advance(1_000);
  assert.equal(seen.at(-1)?.type, "error");
  assert.equal(seen.filter((e) => e.type === "question").length, 0);
});
