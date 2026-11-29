import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Answer, Question } from "./pipeline.ts";
import { ANSWER_TIMEOUT_MS, VISITOR_ANSWER_TIMEOUT_MS, VISITOR_SOURCES_TIMEOUT_MS, answerRun, askerFor, cookieOf, endRun, runCookie, runOpenTo, sourcesOpen, withDeadline } from "./runs.ts";
import type { Run } from "./runs.ts";
import { SOURCES_QUESTION } from "./sources/rules.ts";
import { runSourcesDir } from "./sources/store.ts";
import type { OwnFile } from "./sources/store.ts";

// Own sources live under data/ of the working directory: here a folder of this test's own.
process.chdir(await mkdtemp(path.join(tmpdir(), "inherit-runs-lib-")));

// A run as the registry keeps it, without a pipeline behind it.
const runOf = (tokenHash?: string): Run => ({ id: "0f8fad5b-d9cb-469f-a165-70867728950e", url: "https://acme.com/", events: [], listeners: new Set(), finished: false, startedAt: 0, tokenHash });
const question = (id: string): Question => ({ id, kind: "taste", title: id, options: [{ id: "a", name: "A", concept: "", why: "", personality: "", file: null }] });
const waiting = Symbol("waiting");
const registry = () => (globalThis as unknown as { __hausstilRuns: Map<string, Run> }).__hausstilRuns;
const state = (p: Promise<unknown>) => Promise.race([p, Promise.resolve(waiting)]);

test("a visitor's run waits two minutes, then takes every later default at once", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const run = runOf("ab".repeat(32));
  const ask = askerFor(run);
  const first = ask(question("taste-1"));
  t.mock.timers.tick(VISITOR_ANSWER_TIMEOUT_MS - 1);
  assert.equal(await state(first), waiting);
  t.mock.timers.tick(1);
  assert.equal(await first, null);
  assert.equal(run.unattended, true);
  // Nobody is watching any more: no timer, no open question, the build goes on.
  assert.equal(await state(ask(question("taste-2"))), null);
  assert.equal(run.pending, undefined);
});

test("an answer in time is taken, and the admin's runs keep waiting ten minutes per question", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const visitor = runOf("ab".repeat(32));
  const answered = askerFor(visitor)(question("taste-1"));
  visitor.pending!.resolve({ optionId: "a" });
  assert.deepEqual(await answered, { optionId: "a" });
  assert.equal(visitor.unattended, undefined);

  const admin = runOf();
  const ask = askerFor(admin);
  const first = ask(question("taste-1"));
  t.mock.timers.tick(VISITOR_ANSWER_TIMEOUT_MS);
  assert.equal(await state(first), waiting);
  t.mock.timers.tick(ANSWER_TIMEOUT_MS - VISITOR_ANSWER_TIMEOUT_MS);
  assert.equal(await first, null);
  assert.equal(admin.unattended, undefined);
  assert.equal(await state(ask(question("taste-2"))), waiting); // the next question still waits for the admin
});

test("a question says when inherit decides, in run time, and says nothing once nobody is watching", () => {
  const visitor = { ...runOf("ab".repeat(32)), startedAt: 1_000 };
  const asked = { type: "question" as const, question: question("taste-1") };
  assert.deepEqual(withDeadline(visitor, asked, 61_000), { ...asked, closesAt: 60_000 + VISITOR_ANSWER_TIMEOUT_MS, waitMs: VISITOR_ANSWER_TIMEOUT_MS });
  assert.deepEqual(withDeadline(runOf(), asked, 5_000), { ...asked, closesAt: 5_000 + ANSWER_TIMEOUT_MS, waitMs: ANSWER_TIMEOUT_MS });
  // Every later question of an unattended run is decided at once, so it has no time to show.
  assert.deepEqual(withDeadline({ ...visitor, unattended: true }, asked, 61_000), asked);
  const other = { type: "stage" as const, stage: "look" as const, status: "start" as const };
  assert.equal(withDeadline(visitor, other), other);
});

test("only the person who started a run, or the admin, may follow and answer it", () => {
  const token = "s3cret-token";
  const run = runOf(createHash("sha256").update(token).digest("hex"));
  const request = (headers: Record<string, string>) => new Request("http://inherit.test/api/runs/x/events", { headers });
  assert.equal(runOpenTo(run, request({ cookie: `theme=dark; ${runCookie(run.id)}=${token}` })), true);
  assert.equal(runOpenTo(run, request({ cookie: `${runCookie(run.id)}=wrong` })), false);
  assert.equal(runOpenTo(run, request({})), false);
  assert.equal(runOpenTo(run, request({ "x-inherit-admin": "1" })), true);
  assert.equal(runOpenTo(runOf(), request({ cookie: `${runCookie(run.id)}=${token}` })), false); // the admin's runs have no token
  assert.equal(cookieOf(request({ cookie: "a=1; ab=2" }), "ab"), "2");
  assert.equal(cookieOf(request({ cookie: "a=1" }), "b"), undefined);
});

test("own sources wait five minutes for a visitor, and letting them pass leaves the run attended", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const run = runOf("ab".repeat(32));
  const ask = askerFor(run);
  const sources = ask(SOURCES_QUESTION);
  assert.equal(sourcesOpen(run), true);
  t.mock.timers.tick(VISITOR_SOURCES_TIMEOUT_MS - 1);
  assert.equal(await state(sources), waiting);
  t.mock.timers.tick(1);
  assert.equal(await sources, null);
  assert.equal(run.unattended, undefined);
  assert.equal(sourcesOpen(run), false);
  // The taste pair after it still waits its own two minutes for the person.
  const tone = ask(question("taste-tone"));
  t.mock.timers.tick(VISITOR_ANSWER_TIMEOUT_MS - 1);
  assert.equal(await state(tone), waiting);
  // The page shows the same five minutes; the admin keeps ten, as for every question.
  const asked = { type: "question" as const, question: SOURCES_QUESTION };
  assert.deepEqual(withDeadline(run, asked, 1_000), { ...asked, closesAt: 1_000 + VISITOR_SOURCES_TIMEOUT_MS, waitMs: VISITOR_SOURCES_TIMEOUT_MS });
  assert.deepEqual(withDeadline(runOf(), asked, 1_000), { ...asked, closesAt: 1_000 + ANSWER_TIMEOUT_MS, waitMs: ANSWER_TIMEOUT_MS });
});

test("own sources to use come with the files the run holds and are ready, never with what the person sent", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const file = (id: string, ready: boolean): OwnFile => ({ id, name: `${id}.md`, kind: "text", mimeType: "text/markdown", size: 3, path: `/x/${id}.md`, ready });
  const run = { ...runOf("ab".repeat(32)), id: "7d444840-9dc0-11d1-b245-5ffdce74fad2", files: [file("a", true), file("b", false)] };
  registry().set(run.id, run);
  const answered = askerFor(run)(SOURCES_QUESTION);
  const sent = { optionId: "use", urls: [{ url: "https://acme.com/press", as: "content" as const }], files: [file("forged", true)] } as Answer;
  assert.equal(answerRun(run.id, "sources", sent), true);
  assert.deepEqual(await answered, { optionId: "use", comment: undefined, urls: sent.urls, files: [run.files[0]] });
  // Skipping carries nothing along.
  const skipped = askerFor(run)(SOURCES_QUESTION);
  assert.equal(answerRun(run.id, "sources", { optionId: "skip", urls: sent.urls }), true);
  assert.deepEqual(await skipped, { optionId: "skip", comment: undefined });
  registry().delete(run.id);
});

test("the end of a run, finished or failed, removes the files of that run and only those", async () => {
  const run = { ...runOf(), id: "1b4e28ba-2fa1-11d2-883f-0016d3cca427" };
  const other = "6fa459ea-ee8a-3ca4-894e-db77e160355e";
  for (const id of [run.id, other]) {
    await mkdir(runSourcesDir(id), { recursive: true });
    await writeFile(path.join(runSourcesDir(id), "f.pdf"), "%PDF-");
  }
  run.files = [];
  await endRun(run);
  assert.equal(run.finished, true);
  assert.equal(run.files, undefined);
  assert.deepEqual(await readdir(path.join("data", "run-sources")), [other]);
  await endRun(run); // a second end finds nothing left and does not fail
});
