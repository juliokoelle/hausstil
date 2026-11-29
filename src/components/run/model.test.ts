import test from "node:test";
import assert from "node:assert/strict";
import type { Question, RunEvent } from "../../lib/pipeline.ts";
import { READ_SOURCES_S, STAGES, drawTiles, fontNames, initialState, leftLabel, nameFromTitle, pendingQuestion, progressShare, reduce, runningLate, secondsLeft, slots, stageInfo, stageLeft, stoppedTitle, timeLeft, vivid } from "./model.ts";

const play = (events: RunEvent[], at: (number | null)[] = []) => events.reduce((s, e, i) => reduce(s, e, at[i] ?? null), initialState());

const taste = (axis: string): Question => ({ id: `taste-${axis}`, kind: "taste", title: axis, options: [{ id: "a", name: "A", concept: "", why: "", personality: "", file: null }] });

test("a replayed run takes each step's start from the steps that finished before it", () => {
  const s = play([
    { type: "stage", stage: "look", status: "start" },
    { type: "stage", stage: "look", status: "done", ms: 15_000 },
    { type: "stage", stage: "read", status: "start" },
    { type: "stage", stage: "read", status: "done", ms: 30_000 },
    { type: "stage", stage: "brand", status: "start" },
    { type: "stage", stage: "company", status: "start" },
    { type: "stage", stage: "company", status: "done", ms: 80_000 },
    { type: "stage", stage: "brand", status: "done", ms: 100_000 },
    { type: "stage", stage: "taste", status: "start" },
  ]);
  assert.deepEqual(s.order, ["look", "read", "brand", "company", "taste"]);
  assert.equal(s.status.read.startAt, 15_000);
  assert.equal(s.status.company.startAt, 45_000);
  // Side by side: the next step waits for the slower one.
  assert.equal(s.status.taste.startAt, 145_000);
});

test("an event that arrives live keeps its own time when it is later than the replayed guess", () => {
  const s = play([
    { type: "stage", stage: "look", status: "start" },
    { type: "stage", stage: "look", status: "done", ms: 10_000 },
    { type: "stage", stage: "read", status: "start" },
  ], [null, null, 14_000]);
  assert.equal(s.status.read.startAt, 14_000);
});

test("the estimate counts the slowest step of each slot and never reaches zero while a step runs", () => {
  const fresh = initialState();
  assert.equal(secondsLeft(fresh.status, 0), 407);
  assert.equal(leftLabel(secondsLeft(fresh.status, 0)), "About 7 min left");
  const reading = play([
    { type: "stage", stage: "look", status: "start" },
    { type: "stage", stage: "look", status: "done", ms: 20_000 },
    { type: "stage", stage: "read", status: "start" },
  ]);
  assert.equal(secondsLeft(reading.status, 30_000), 407 - 20 - 10);
  // Far past its usual time, a step still claims a little time and the page says it is late.
  assert.equal(secondsLeft(reading.status, 600_000), 6 + 357);
  assert.equal(runningLate(reading.status, 600_000), true);
  assert.equal(runningLate(reading.status, 30_000), false);
  assert.equal(leftLabel(30), "Less than a minute left");
});

test("the progress bar fills with time but stays short of full until a step says it is done", () => {
  const s = play([{ type: "stage", stage: "look", status: "start" }]);
  const first = slots(s.status, 600_000)[0];
  assert.equal(first.state, "running");
  assert.equal(first.fill, 0.8);
  assert.ok(progressShare(s.status, 0) < 0.01);
  const done = play([{ type: "stage", stage: "look", status: "start" }, { type: "stage", stage: "look", status: "done", ms: 1 }]);
  assert.equal(slots(done.status, 0)[0].fill, 1);
});

test("the question that waits is the first unanswered taste pair, then the mascot", () => {
  let s = play([{ type: "question", question: taste("tone") }]);
  assert.equal(pendingQuestion(s)?.id, "taste-tone");
  s = reduce(s, { type: "answered", questionId: "taste-tone", optionId: "a", auto: false });
  assert.equal(pendingQuestion(s), null);
  s = reduce(s, { type: "question", question: { ...taste("x"), id: "mascot", kind: "mascot" } });
  assert.equal(pendingQuestion(s)?.id, "mascot");
  s = reduce(s, { type: "error", message: "gone" });
  assert.equal(pendingQuestion(s), null);
});

test("own sources are asked first, kept apart from the mascot, and once used the step takes the time reading them needs", () => {
  const sources: Question = { id: "sources", kind: "sources", title: "Your own sources", options: [{ id: "use", name: "Use these", concept: "", why: "", personality: "", file: null }, { id: "skip", name: "Skip", concept: "", why: "", personality: "", file: null }] };
  let s = play(
    [{ type: "stage", stage: "sources", status: "start" }, { type: "question", question: sources, closesAt: 400_000, waitMs: 300_000 }, { type: "question", question: taste("tone") }],
    [100_000, 100_000, 100_000],
  );
  assert.equal(pendingQuestion(s)?.id, "sources");
  assert.equal(s.question, undefined); // the mascot's place stays free
  assert.equal(timeLeft(s, "sources", 160_000), 240_000);
  // Answered after a minute: the step now needs about two more minutes from here, not its usual moment.
  s = reduce(s, { type: "answered", questionId: "sources", optionId: "use", auto: false }, 160_000);
  assert.equal(s.sourcesAnswer?.optionId, "use");
  assert.equal(s.answered, undefined);
  assert.equal(pendingQuestion(s)?.id, "taste-tone");
  assert.equal(s.status.sources.typical, 60 + READ_SOURCES_S);
  assert.equal(stageLeft("sources", s.status.sources, 190_000), READ_SOURCES_S - 30);
  assert.equal(runningLate(s.status, 190_000), false);
  // Skipped, nothing more is expected of it.
  const skipped = reduce(play([{ type: "stage", stage: "sources", status: "start" }, { type: "question", question: sources }]), { type: "answered", questionId: "sources", optionId: "skip", auto: false }, 5_000);
  assert.equal(skipped.status.sources.typical, undefined);
  assert.equal(pendingQuestion(skipped), null);
  assert.deepEqual(STAGES.map((x) => x.id).slice(3, 6), ["company", "sources", "taste"]);
});

test("a stopped build keeps the time it stopped at: when the error came, or the last moment a replay knows", () => {
  const steps: RunEvent[] = [{ type: "stage", stage: "look", status: "start" }, { type: "stage", stage: "look", status: "done", ms: 20_000 }];
  assert.equal(play([...steps, { type: "error", message: "gone" }], [null, null, 31_000]).endedAt, 31_000);
  assert.equal(play([...steps, { type: "error", message: "gone" }]).endedAt, 20_000);
});

test("a question keeps the moment inherit decides, and the time left never goes below zero", () => {
  let s = play([{ type: "question", question: taste("tone"), closesAt: 150_000, waitMs: 120_000 }]);
  assert.deepEqual(s.deadlines["taste-tone"], { closesAt: 150_000, waitMs: 120_000 });
  assert.equal(timeLeft(s, "taste-tone", 48_000), 102_000);
  assert.equal(timeLeft(s, "taste-tone", 200_000), 0);
  // A question sent without a limit (nobody is watching any more) has none.
  s = reduce(s, { type: "question", question: { ...taste("x"), id: "mascot", kind: "mascot" } });
  assert.equal(timeLeft(s, "mascot", 0), null);
});

test("names come from the part of the page title that matches the host, colors with the most color come first", () => {
  assert.equal(nameFromTitle("Qontext – Context repository for the AI-native company", "qontext.ai"), "Qontext");
  assert.equal(nameFromTitle("Raycast - Your shortcut to everything", "raycast.com"), "Raycast");
  assert.equal(nameFromTitle("Home | Acme", "acme.com"), "Acme");
  assert.equal(nameFromTitle("Startseite - Acme", "www.acme.de"), "Acme");
  assert.equal(nameFromTitle("Welcome – Acme Inc", "acme.co.uk"), "Acme Inc");
  assert.equal(nameFromTitle("Acme | Home", "getacme.com"), "Acme");
  assert.equal(nameFromTitle("{Tech: Europe}", "techeurope.io"), "{Tech: Europe}");
  // Nothing matches: the page shows the host instead of a word from the title.
  assert.equal(nameFromTitle("Welcome to Acme", "acme.com"), null);
  assert.equal(nameFromTitle("A very long page title that reads like a sentence", "example.com"), null);
  assert.deepEqual(vivid(["#fafafa", "#412bcf", "#717680", "#000000", "nope"], 2), ["#412bcf", "#717680"]);
});

test("fonts read as names, steps that stopped say so, and pictures match their plan one by one", () => {
  assert.deepEqual(fontNames(["-apple-system, SF Mono", "Inter", "\"Inter\", system-ui", "ui-monospace"]), ["System font", "SF Mono", "Inter", "System mono"]);
  assert.equal(stoppedTitle(stageInfo("brand"), false), "Stopped while understanding the brand");
  assert.equal(stoppedTitle(stageInfo("look"), true), "Lost the connection while looking at the site");
  const visual = (id: string, title: string) => ({ type: "visual" as const, id, title, kind: "chart", file: `brand/visuals/${id}.svg`, checkScore: null });
  const tiles = drawTiles(["Map", "Plans", "Map"], [visual("map-2", "Map"), visual("mascot", "Bean"), visual("extra", "Extra"), visual("map-1", "Map")].map((v) => (v.id === "mascot" ? { ...v, kind: "mascot" } : v)));
  // Two pictures with one title each get their own drawing; a drawing nobody planned comes last; the mascot is not a picture.
  assert.deepEqual(tiles.map((t) => [t.title, t.visual?.id ?? null]), [["Map", "map-2"], ["Plans", null], ["Map", "map-1"], ["Extra", "extra"]]);
});

test("after a reload while own sources are read, the estimate counts from the answer the server stamped, not from the step's start", () => {
  const sources: Question = { id: "sources", kind: "sources", title: "Your own sources", options: [{ id: "use", name: "Use these", concept: "", why: "", personality: "", file: null }] };
  const events: RunEvent[] = [
    { type: "stage", stage: "look", status: "start" },
    { type: "stage", stage: "look", status: "done", ms: 20_000 },
    { type: "stage", stage: "read", status: "start" },
    { type: "stage", stage: "read", status: "done", ms: 30_000 },
    { type: "stage", stage: "brand", status: "start" },
    { type: "stage", stage: "company", status: "start" },
    { type: "stage", stage: "company", status: "done", ms: 90_000 },
    { type: "stage", stage: "brand", status: "done", ms: 150_000 },
    { type: "stage", stage: "sources", status: "start" },
    { type: "question", question: sources },
    // Three minutes of adding files, then "Use these".
    { type: "answered", questionId: "sources", optionId: "use", auto: false, answeredAt: 380_000 },
  ];
  const replayed = play(events);
  assert.equal(replayed.status.sources.startAt, 200_000);
  assert.equal(replayed.status.sources.typical, 180 + READ_SOURCES_S);
  assert.equal(stageLeft("sources", replayed.status.sources, 440_000), 60);
  assert.equal(runningLate(replayed.status, 440_000), false);
});
