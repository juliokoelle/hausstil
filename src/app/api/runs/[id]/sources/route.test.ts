import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, readdir } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Question } from "../../../../../lib/pipeline.ts";
import type { Run } from "../../../../../lib/runs.ts";

// The route's "@/" imports, resolved the way Next resolves them.
const src = pathToFileURL(`${path.resolve(import.meta.dirname, "../../../../..")}/`);
registerHooks({ resolve: (specifier, context, next) => next(specifier.startsWith("@/") ? new URL(specifier.slice(2), src).href : specifier, context) });
process.chdir(await mkdtemp(path.join(tmpdir(), "inherit-sources-route-")));
const { DELETE, GET, POST } = await import("./route.ts");
const { runCookie } = await import("@/lib/runs.ts");
const { SOURCES_QUESTION } = await import("@/lib/sources/rules.ts");
const { MAX_FILES, MAX_FILE_BYTES } = await import("@/lib/sources/rules.ts");
const registry = (globalThis as unknown as { __hausstilRuns: Map<string, Run> }).__hausstilRuns;

const TOKEN = "visitor-token";
let n = 0;
/** A visitor's run, waiting for this question (or for none). */
function runWaitingFor(question: Question | null): Run {
  const id = `0f8fad5b-d9cb-469f-a165-${String(++n).padStart(12, "0")}`;
  const run: Run = { id, url: "https://acme.com/", events: [], listeners: new Set(), finished: false, startedAt: 0, tokenHash: createHash("sha256").update(TOKEN).digest("hex") };
  if (question) run.pending = { question, resolve: () => {}, timer: setTimeout(() => {}, 0) };
  registry.set(id, run);
  return run;
}
const mine = (run: Run) => ({ cookie: `${runCookie(run.id)}=${TOKEN}` });
const params = (run: Run) => ({ params: Promise.resolve({ id: run.id }) });

function upload(run: Run, files: { name: string; bytes: Buffer | string }[], headers: Record<string, string> = mine(run)) {
  const form = new FormData();
  for (const f of files) form.append("file", new File([typeof f.bytes === "string" ? f.bytes : new Uint8Array(f.bytes)], f.name));
  return POST(new Request(`http://inherit.test/api/runs/${run.id}/sources`, { method: "POST", body: form, headers }), params(run));
}
const remove = (run: Run, file: string, headers: Record<string, string> = mine(run)) =>
  DELETE(new Request(`http://inherit.test/api/runs/${run.id}/sources?file=${encodeURIComponent(file)}`, { method: "DELETE", headers }), params(run));
const list = (run: Run, headers: Record<string, string> = mine(run)) => GET(new Request(`http://inherit.test/api/runs/${run.id}/sources`, { headers }), params(run));
const said = async (res: Response): Promise<[number, string]> => [res.status, ((await res.json()) as { error?: string }).error ?? "ok"];
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);

test("only the person who started the run adds files, and only while the build asks for them", async () => {
  const run = runWaitingFor(SOURCES_QUESTION);
  const notes = [{ name: "notes.md", bytes: "# Voice" }];
  assert.deepEqual(await said(await upload(run, notes, { cookie: `${runCookie(run.id)}=someone-else` })), [401, "This build belongs to someone else."]);
  assert.deepEqual(await said(await upload(run, notes, {})), [401, "This build belongs to someone else."]);
  assert.deepEqual(await said(await upload(runWaitingFor(null), notes)), [409, "Files can be added only while the build asks for them."]);
  const taste = { ...SOURCES_QUESTION, id: "taste-tone", kind: "taste" as const };
  assert.deepEqual(await said(await upload(runWaitingFor(taste), notes)), [409, "Files can be added only while the build asks for them."]);
  const finished = runWaitingFor(SOURCES_QUESTION);
  finished.finished = true;
  assert.deepEqual(await said(await upload(finished, notes)), [409, "Files can be added only while the build asks for them."]);
  assert.deepEqual(await said(await POST(new Request("http://inherit.test/api/runs/x/sources", { method: "POST" }), { params: Promise.resolve({ id: "nope" }) })), [404, "No such run."]);
  // The admin may, as for answers.
  assert.equal((await upload(run, notes, { "x-inherit-admin": "1" })).status, 201);
});

test("a file is let in by its bytes, stored under an id of its own in the run's folder, and taken back out", async () => {
  const run = runWaitingFor(SOURCES_QUESTION);
  const res = await upload(run, [{ name: "../../inside/acme.com/Brand Voice.md", bytes: "# Voice\nCalm." }]);
  assert.equal(res.status, 201);
  const { file } = (await res.json()) as { file: { id: string; name: string; size: number; kind: string } };
  assert.deepEqual({ ...file, id: "" }, { id: "", name: "Brand Voice.md", size: 13, kind: "text" });
  const folder = path.join("data", "run-sources", run.id);
  assert.deepEqual(await readdir(folder), [`${file.id}.md`]);
  assert.equal(await readFile(path.join(folder, `${file.id}.md`), "utf8"), "# Voice\nCalm.");
  assert.equal(run.files?.[0].ready, true);
  // A picture sent as a PDF is a picture: stored as one, named as it was sent.
  const photo = (await (await upload(run, [{ name: "logo.pdf", bytes: PNG }])).json()) as { file: { id: string; name: string; kind: string } };
  assert.deepEqual([photo.file.name, photo.file.kind], ["logo.pdf", "image"]);
  assert.ok((await readdir(folder)).includes(`${photo.file.id}.png`));

  assert.deepEqual(await said(await remove(run, file.id, { cookie: `${runCookie(run.id)}=someone-else` })), [401, "This build belongs to someone else."]);
  assert.deepEqual(await said(await remove(run, file.id)), [200, "ok"]);
  assert.deepEqual(await readdir(folder), [`${photo.file.id}.png`]);
  assert.deepEqual(run.files?.map((f) => f.id), [photo.file.id]);
  assert.deepEqual(await said(await remove(run, file.id)), [404, "No such file."]);
  assert.deepEqual(await said(await remove(run, "../../etc/passwd")), [400, "Say which file."]);
});

test("too large, of the wrong type, too many or more than one at once is refused before anything is kept", async () => {
  const run = runWaitingFor(SOURCES_QUESTION);
  assert.deepEqual(await said(await upload(run, [{ name: "big.pdf", bytes: Buffer.concat([Buffer.from("%PDF-"), Buffer.alloc(MAX_FILE_BYTES)]) }])), [413, "Files can be at most 8 MB."]);
  assert.deepEqual(await said(await upload(run, [{ name: "huge.png", bytes: Buffer.concat([PNG, Buffer.alloc(4 * 1024 * 1024)]) }])), [413, "Images can be at most 4 MB."]);
  assert.equal((await upload(run, [{ name: "setup.exe", bytes: "MZ\u0090" }])).status, 415);
  assert.equal((await upload(run, [{ name: "page.html", bytes: "<script>alert(1)</script>" }])).status, 415);
  assert.deepEqual(await said(await upload(run, [{ name: "a.md", bytes: "a" }, { name: "b.md", bytes: "b" }])), [400, "Send one file at a time."]);
  assert.deepEqual(await said(await upload(run, [])), [400, "Send one file at a time."]);
  const declared = await POST(new Request(`http://inherit.test/api/runs/${run.id}/sources`, { method: "POST", body: "x", headers: { ...mine(run), "content-length": String(MAX_FILE_BYTES * 2) } }), params(run));
  assert.equal(declared.status, 413);
  assert.equal(run.files?.length ?? 0, 0);

  // Sent all at once, they still stop at the cap.
  const results = await Promise.all(Array.from({ length: MAX_FILES + 3 }, (_, i) => upload(run, [{ name: `n${i}.md`, bytes: `note ${i}` }])));
  assert.equal(results.filter((r) => r.status === 201).length, MAX_FILES);
  assert.deepEqual(await said(results.find((r) => r.status !== 201)!), [409, `At most ${MAX_FILES} files per build.`]);
  assert.equal((await readdir(path.join("data", "run-sources", run.id))).length, MAX_FILES);
});

test("what the person added reaches the build from the run's own folder, and goes with the run", async () => {
  const { askerFor, endRun } = await import("@/lib/runs.ts");
  const { readDocs } = await import("@/lib/sources/read.ts");
  const { POST: answer } = await import("../answer/route.ts");
  const run = runWaitingFor(null);
  const asked = askerFor(run)(SOURCES_QUESTION);
  const { file } = (await (await upload(run, [{ name: "voice.md", bytes: "# Voice\nCalm and exact." }])).json()) as { file: { id: string } };
  const res = await answer(new Request(`http://inherit.test/api/runs/${run.id}/answer`, { method: "POST", headers: { ...mine(run), "content-type": "application/json" }, body: JSON.stringify({ questionId: "sources", optionId: "use", files: [file.id] }) }), params(run));
  assert.equal(res.status, 200);
  const got = await asked;
  assert.deepEqual(got?.files?.map((f) => [f.id, f.name, path.dirname(f.path)]), [[file.id, "voice.md", path.join(process.cwd(), "data", "run-sources", run.id)]]);
  const own = await readDocs(got?.files ?? [], [], { pdf: async () => "", page: async () => null, look: async () => Promise.reject(new Error("no")) });
  assert.deepEqual(own.docs, [{ name: "voice.md", text: "# Voice\nCalm and exact.", added: true }]);
  // No more files once the question is answered, and none left once the run is over.
  assert.equal((await upload(run, [{ name: "late.md", bytes: "late" }])).status, 409);
  await endRun(run);
  await assert.rejects(readdir(path.join("data", "run-sources", run.id)), { code: "ENOENT" });
});

test("a page that comes back sees the files it added before, and only its owner sees them", async () => {
  const run = runWaitingFor(SOURCES_QUESTION);
  const { file } = (await (await upload(run, [{ name: "brand.md", bytes: "# Brand" }])).json()) as { file: { id: string } };
  const res = await list(run);
  assert.equal(res.status, 200);
  // Names and sizes for the chips, never a path on the server.
  assert.deepEqual(await res.json(), { files: [{ id: file.id, name: "brand.md", size: 7, kind: "text" }] });
  assert.deepEqual(await said(await list(run, { cookie: `${runCookie(run.id)}=someone-else` })), [401, "This build belongs to someone else."]);
  assert.deepEqual(await said(await list(runWaitingFor(null))), [409, "Files can be added only while the build asks for them."]);
});
