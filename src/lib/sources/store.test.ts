import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { newRunFile, removeRunFile, runSourcesDir, runSourcesRoot, sweepRunSources, writeRunFile } from "./store.ts";

process.chdir(await mkdtemp(path.join(tmpdir(), "inherit-store-")));
const RUN = "0f8fad5b-d9cb-469f-a165-70867728950e";
const OLD = "6fa459ea-ee8a-3ca4-894e-db77e160355e";

test("a run's file lives in that run's own folder, under an id and the extension its bytes gave it", async () => {
  const file = newRunFile(RUN, "Brand Book.pdf", 9, { kind: "pdf", ext: ".pdf", mimeType: "application/pdf" });
  assert.equal(path.dirname(file.path), path.join(process.cwd(), "data", "run-sources", RUN));
  assert.equal(path.basename(file.path), `${file.id}.pdf`);
  assert.equal(file.ready, false);
  await writeRunFile(file, Buffer.from("%PDF-1.7"));
  assert.equal(await readFile(file.path, "utf8"), "%PDF-1.7");
  // Only this process's user may open them.
  assert.equal((await stat(file.path)).mode & 0o777, 0o600);
  assert.equal((await stat(runSourcesDir(RUN))).mode & 0o777, 0o700);
  await assert.rejects(writeRunFile(file, Buffer.from("again")), { code: "EEXIST" });
  await removeRunFile(file);
  assert.deepEqual(await readdir(runSourcesDir(RUN)), []);
  // Nothing but a run id names a folder.
  for (const id of ["..", "../inside/acme.com", "x", `${RUN}/..`]) assert.throws(() => runSourcesDir(id), id);
});

test("a run that starts sweeps away what runs stopped by a restart left behind, and keeps its own", async () => {
  await writeRunFile(newRunFile(OLD, "a.md", 1, { kind: "text", ext: ".md", mimeType: "text/markdown" }), Buffer.from("a"));
  await writeRunFile(newRunFile(RUN, "b.md", 1, { kind: "text", ext: ".md", mimeType: "text/markdown" }), Buffer.from("b"));
  await sweepRunSources(RUN);
  assert.deepEqual(await readdir(runSourcesRoot()), [RUN]);
  await sweepRunSources();
  assert.deepEqual(await readdir(runSourcesRoot()), []);
});
