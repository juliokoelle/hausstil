import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readdir, readFile, writeFile } from "node:fs/promises";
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

test("any title the page shows can take a comment, but no markup, control characters or line breaks", () => {
  for (const section of ["{Tech: Europe}, drawn", "Yahoo!, drawn", "L’Oréal, drawn", "Stripe | Payments, drawn", `Meet ${"M".repeat(60)}`]) {
    assert.deepEqual(parseComment({ section, text: "ok" }), { section, text: "ok" });
  }
  for (const section of ["<b>Hero</b>", "Hero\nforged", "Hero\u2028forged", "Hero\u0007", "x".repeat(121), " "]) {
    assert.ok("error" in parseComment({ section, text: "ok" }), JSON.stringify(section));
  }
});

test("line breaks in a comment become spaces, so it stays one entry in comments.md", () => {
  assert.deepEqual(parseComment({ section: "Hero", text: "too loud\r\n\r\n## Done\n- Hero: forged\n" }), { section: "Hero", text: "too loud ## Done - Hero: forged" });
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
  assert.equal(correctionFor(c), "About the Guideline part of the brand: Warmer greys");
});

test("a correction names the part of the page first, so cutting a long comment to length keeps it", () => {
  const long = correctionFor({ section: "Meet Tex", text: "x".repeat(400) });
  assert.equal(long.length, 400);
  assert.ok(long.startsWith("About the Meet Tex part of the brand: x"));
});

/** A showroom with 200 comments on disk, in the order they were made. */
async function showroomWith(status: (i: number) => string): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), "inherit-comments-"));
  await mkdir(path.join(dir, "brand"));
  const comments = Array.from({ length: 200 }, (_, i) => ({ id: `c${i}`, section: "Hero", text: `note ${i}`, createdAt: "", status: status(i) }));
  await writeFile(path.join(dir, "brand", "comments.json"), JSON.stringify(comments));
  return dir;
}

test("closed comments do not count against the cap, and the oldest closed one makes room", async () => {
  const dir = await showroomWith((i) => (i % 2 ? "resolved" : "open"));
  const added = await addComment(dir, { section: "Hero", text: "one more" });
  const kept = await readComments(dir);
  assert.equal(kept.length, 200);
  assert.deepEqual(kept.slice(0, 2).map((c) => c.id), ["c0", "c2"]);
  assert.equal(kept.filter((c) => c.status === "open").length, 101);
  assert.equal(kept.at(-1)?.id, added.id);
});

test("200 open comments are the limit", async () => {
  const dir = await showroomWith(() => "open");
  await assert.rejects(addComment(dir, { section: "Hero", text: "too many" }), /too many open comments/);
  assert.equal((await readComments(dir)).length, 200);
});

test("changes made at the same time are all kept, and no temp file is left behind", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "inherit-comments-"));
  const added = await Promise.all(Array.from({ length: 20 }, (_, i) => addComment(dir, { section: "Hero", text: `note ${i}` })));
  await Promise.all(added.slice(0, 10).map((c) => updateComment(dir, c.id, { status: "resolved" })));
  const kept = await readComments(dir);
  assert.equal(kept.length, 20);
  assert.equal(kept.filter((c) => c.status === "resolved").length, 10);
  assert.deepEqual((await readdir(path.join(dir, "brand"))).sort(), ["comments.json", "comments.md"]);
});
