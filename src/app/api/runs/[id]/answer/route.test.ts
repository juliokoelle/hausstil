import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { registerHooks } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Answer, Question } from "../../../../../lib/pipeline.ts";
import type { Run } from "../../../../../lib/runs.ts";
import type { OwnFile } from "../../../../../lib/sources/store.ts";

// The route's "@/" imports, resolved the way Next resolves them.
const src = pathToFileURL(`${path.resolve(import.meta.dirname, "../../../../..")}/`);
registerHooks({ resolve: (specifier, context, next) => next(specifier.startsWith("@/") ? new URL(specifier.slice(2), src).href : specifier, context) });
const { POST } = await import("./route.ts");
const { runCookie } = await import("@/lib/runs.ts");
const { SOURCES_QUESTION } = await import("@/lib/sources/rules.ts");
const registry = (globalThis as unknown as { __hausstilRuns: Map<string, Run> }).__hausstilRuns;

const TOKEN = "visitor-token";
let n = 0;
/** A visitor's run waiting for this question; `answers` collects what reaches the pipeline. */
function waiting(question: Question, files: OwnFile[] = []) {
  const id = `7d444840-9dc0-11d1-b245-${String(++n).padStart(12, "0")}`;
  const answers: (Answer | null)[] = [];
  const run: Run = { id, url: "https://acme.com/", events: [], listeners: new Set(), finished: false, startedAt: 0, tokenHash: createHash("sha256").update(TOKEN).digest("hex"), files };
  run.pending = { question, resolve: (a) => answers.push(a), timer: setTimeout(() => {}, 0) };
  registry.set(id, run);
  return { run, answers };
}
const answer = (run: Run, body: unknown, cookie = `${runCookie(run.id)}=${TOKEN}`) =>
  POST(new Request(`http://inherit.test/api/runs/${run.id}/answer`, { method: "POST", headers: { "content-type": "application/json", cookie }, body: JSON.stringify(body) }), { params: Promise.resolve({ id: run.id }) });
const said = async (res: Response): Promise<[number, string]> => [res.status, ((await res.json()) as { error?: string }).error ?? "ok"];
const notes: OwnFile = { id: "0f8fad5b-d9cb-469f-a165-70867728950e", name: "notes.md", kind: "text", mimeType: "text/markdown", size: 3, path: "/nowhere/a.md", ready: true };
/** "Use these" as the page sends it: the pages, and the ids of the files it shows as ready. */
const use = (urls: unknown, files: unknown = [notes.id]) => ({ questionId: "sources", optionId: "use", urls, files });

test("pages to read are checked before the run hears of them: how many, which scheme, where they point", async () => {
  const { run, answers } = waiting(SOURCES_QUESTION, [notes]);
  const refused = async (urls: unknown) => (await said(await answer(run, use(urls))))[1];
  assert.equal(await refused(Array.from({ length: 4 }, (_, i) => ({ url: `https://8.8.8.8/${i}`, as: "style" }))), "At most 3 pages.");
  assert.equal(await refused({ url: "https://8.8.8.8/", as: "style" }), "Send the pages as a list.");
  assert.equal(await refused([{ url: "https://8.8.8.8/", as: "both" }]), "Mark each page as style or content.");
  assert.match(await refused([{ url: "ftp://8.8.8.8/kit.pdf", as: "content" }]), /only http and https/);
  assert.match(await refused([{ url: "javascript:alert(document.cookie)", as: "content" }]), /only http and https/);
  for (const url of ["http://127.0.0.1:80/", "http://10.1.2.3/", "http://[::1]/", "http://169.254.169.254/latest/meta-data/", "http://localhost/"]) {
    assert.match(await refused([{ url, as: "content" }]), /Only public websites are allowed/, url);
  }
  assert.equal(answers.length, 0);
  assert.ok(run.pending, "the question still waits for a good answer");

  assert.deepEqual(await said(await answer(run, use([{ url: "8.8.8.8/press", as: "content" }, { url: "https://8.8.4.4", as: "style" }]))), [200, "ok"]);
  assert.deepEqual(answers, [{ optionId: "use", comment: undefined, urls: [{ url: "https://8.8.8.8/press", as: "content" }, { url: "https://8.8.4.4/", as: "style" }], files: [notes] }]);
});

test("using nothing is refused, skipping always works, and only the run's owner answers", async () => {
  const empty = waiting(SOURCES_QUESTION, [{ ...notes, ready: false }]);
  assert.deepEqual(await said(await answer(empty.run, use([]))), [400, "Add a file or a page first, or skip."]);
  assert.deepEqual(await said(await answer(empty.run, { questionId: "sources", optionId: "skip", urls: [{ url: "http://127.0.0.1/", as: "style" }] })), [200, "ok"]);
  assert.deepEqual(empty.answers, [{ optionId: "skip", comment: undefined }]);

  const other = waiting(SOURCES_QUESTION, [notes]);
  assert.deepEqual(await said(await answer(other.run, use([]), `${runCookie(other.run.id)}=someone-else`)), [401, "This build belongs to someone else."]);
  // Files alone are enough; a page sent after the question closed is not even looked up.
  assert.deepEqual(await said(await answer(other.run, use(undefined))), [200, "ok"]);
  assert.deepEqual(await said(await answer(other.run, use([{ url: "http://127.0.0.1/", as: "style" }]))), [409, "Nothing is waiting for this answer."]);
});

test("the files to use are the ones the page showed: ids of this run's ready files, never more than the cap", async () => {
  const hidden: OwnFile = { ...notes, id: "6fa459ea-ee8a-3ca4-894e-db77e160355e", name: "old-draft.md" };
  const { run, answers } = waiting(SOURCES_QUESTION, [notes, hidden]);
  for (const files of ["a", [1], ["../../etc/passwd"], Array.from({ length: 9 }, () => notes.id)]) {
    assert.deepEqual(await said(await answer(run, use([], files))), [400, "Say which files to use."], JSON.stringify(files));
  }
  // An id this run does not hold is no file to use.
  assert.deepEqual(await said(await answer(run, use([], ["1b4e28ba-2fa1-11d2-883f-0016d3cca427"]))), [400, "Add a file or a page first, or skip."]);
  assert.equal(answers.length, 0);
  assert.deepEqual(await said(await answer(run, use([], [notes.id]))), [200, "ok"]);
  // A file from before a reload that the page did not show is not read.
  assert.deepEqual(answers, [{ optionId: "use", comment: undefined, urls: [], files: [notes] }]);
});
