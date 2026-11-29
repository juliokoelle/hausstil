import test, { mock } from "node:test";
import assert from "node:assert/strict";
import type { RunEvent } from "../../lib/pipeline.ts";
import { liveFeed } from "./live-feed.ts";

// A stand-in for the browser's EventSource that the test drives by hand.
class FakeSource {
  static CLOSED = 2;
  static last: FakeSource | null = null;
  readyState = 0;
  onopen: (() => void) | null = null;
  onmessage: ((m: { data: string }) => void) | null = null;
  onerror: (() => void) | null = null;
  named = new Map<string, (m: { data: string }) => void>();
  url: string;
  constructor(url: string) {
    this.url = url;
    FakeSource.last = this;
  }
  addEventListener(name: string, fn: (m: { data: string }) => void) {
    this.named.set(name, fn);
  }
  close() {
    this.readyState = FakeSource.CLOSED;
  }
  open() {
    this.readyState = 1;
    this.onopen?.();
  }
  send(e: RunEvent) {
    this.onmessage?.({ data: JSON.stringify(e) });
  }
  word(data: string) {
    this.named.get("replayed")?.({ data });
  }
}
(globalThis as unknown as { EventSource: unknown }).EventSource = FakeSource;

const start: RunEvent = { type: "stage", stage: "look", status: "start" };
const look: RunEvent = { type: "stage", stage: "look", status: "done", ms: 1_000 };
const read: RunEvent = { type: "stage", stage: "read", status: "start" };

function record() {
  const seen: string[] = [];
  return {
    seen,
    handlers: {
      reset: () => seen.push("reset"),
      replayed: () => seen.push("replayed"),
      event: (e: RunEvent, live: boolean) => seen.push(`${live ? "live" : "past"} ${e.type}${e.type === "stage" ? ` ${e.stage} ${e.status}` : ""}`),
      lost: () => seen.push("lost"),
    },
  };
}

test("every connect is the past first, shown at once, then what happens live; the clock follows the server's word", (t) => {
  mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1_000_000 });
  t.after(() => mock.timers.reset());
  const feed = liveFeed("run-1", 30_000);
  assert.equal(feed.startedAt, 970_000);
  const { seen, handlers } = record();
  const stop = feed.connect(handlers);
  const source = FakeSource.last!;
  assert.equal(source.url, "/api/runs/run-1/events");
  source.open();
  source.send(start);
  source.send(look);
  // The server knows how long the run has been going; the page's guess from when it was made gives way.
  source.word(JSON.stringify({ elapsedMs: 45_000 }));
  assert.equal(feed.startedAt, 955_000);
  source.send(read);
  assert.deepEqual(seen, ["reset", "past stage look start", "past stage look done", "replayed", "live stage read start"]);

  // A proxy cut the stream and the browser reconnected: the whole run again, as the past.
  seen.length = 0;
  source.open();
  source.send(start);
  source.word("{}");
  assert.deepEqual(seen, ["reset", "past stage look start", "replayed"]);
  stop();
  assert.equal(source.readyState, FakeSource.CLOSED);
});

test("without the server's word the past ends a moment after connecting; a closed stream is lost; an unknown run is lost at once", (t) => {
  mock.timers.enable({ apis: ["setTimeout", "Date"], now: 0 });
  t.after(() => mock.timers.reset());
  const { seen, handlers } = record();
  liveFeed("run-2", 1_000).connect(handlers);
  const source = FakeSource.last!;
  source.open();
  source.send(start);
  mock.timers.tick(2_000);
  source.send(look);
  source.readyState = FakeSource.CLOSED;
  source.onerror?.();
  assert.deepEqual(seen, ["reset", "past stage look start", "replayed", "live stage look done", "lost"]);

  // A finished run's replay ends with done: shown at once, and the stream is closed.
  const done = record();
  liveFeed("run-3", 1_000).connect(done.handlers);
  const finished = FakeSource.last!;
  finished.open();
  finished.send({ type: "done", host: "acme.com", version: "1.0", ms: 9_000 });
  assert.deepEqual(done.seen, ["reset", "past done", "replayed"]);
  assert.equal(finished.readyState, FakeSource.CLOSED);

  const unknown = record();
  FakeSource.last = null;
  liveFeed("run-4", undefined).connect(unknown.handlers);
  mock.timers.tick(0);
  assert.deepEqual(unknown.seen, ["lost"]);
  assert.equal(FakeSource.last, null);
});
