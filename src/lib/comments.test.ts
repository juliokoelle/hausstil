import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { addComment, correctionFor, parseComment, readComments, updateComment } from "./comments.ts";

test("a comment needs a known part of the page and a short text", () => {
  assert.deepEqual(parseComment({ section: "Meet Tex", text: " too loud " }), { section: "Meet Tex", text: "too loud" });
  assert.deepEqual(parseComment({ section: "Café, drawn", text: "ok" }), { section: "Café, drawn", text: "ok" });
  assert.ok("error" in parseComment({ section: "<script>", text: "x" }));
  assert.ok("error" in parseComment({ section: "Hero", text: "" }));
  assert.ok("error" in parseComment({ section: "Hero", text: "x".repeat(401) }));
});

test("comments are kept, applied with their version, and readable by agents", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "inherit-comments-"));
  const c = await addComment(dir, { section: "Guideline", text: "Warmer greys" });
  assert.equal((await readComments(dir)).length, 1);
  const applied = await updateComment(dir, c.id, { status: "applied", version: "1.3" });
  assert.equal(applied?.status, "applied");
  assert.equal(applied?.version, "1.3");
  assert.equal(await updateComment(dir, "00000000-0000-0000-0000-000000000000", { status: "resolved" }), null);
  const md = await readFile(path.join(dir, "brand", "comments.md"), "utf8");
  assert.match(md, /Guideline: Warmer greys \(applied in v1\.3\)/);
  assert.equal(correctionFor(c), "Warmer greys (about the Guideline part of the brand)");
});
