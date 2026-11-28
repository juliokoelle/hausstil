// Comments on a showroom: the owner points at a part of the page and says what is off. A comment can be
// applied, which turns it into a correction (a new brand version), or resolved without a change.
// They live next to the brand (brand/comments.json) with a Markdown copy agents can read (brand/comments.md).
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { within } from "./paths.ts";

export type Comment = {
  id: string;
  section: string;
  text: string;
  createdAt: string;
  status: "open" | "applied" | "resolved";
  version?: string; // the brand version an applied comment produced
};

const MAX_COMMENTS = 200;
// Any title the page shows, brand names included, but no markup, control characters or line breaks.
const SECTION = /^[^\p{Cc}\u2028\u2029<>]{1,120}$/u;
// Every kind of line break, so a comment stays one line in comments.md and in the correction.
const BREAKS = /[\r\n\u0085\u2028\u2029]+/g;

export async function readComments(dir: string): Promise<Comment[]> {
  return readFile(within(dir, "brand", "comments.json"), "utf8").then((t) => JSON.parse(t) as Comment[], () => []);
}

// One change at a time per brand folder, or two requests read the same list and one drops the other's change.
// Kept on globalThis like the run registry, so every route bundle and dev reload shares the same queue.
const queues = ((globalThis as unknown as { __hausstilCommentWrites?: Map<string, Promise<void>> }).__hausstilCommentWrites ??= new Map<string, Promise<void>>());

function serial<T>(dir: string, work: () => Promise<T>): Promise<T> {
  const key = within(dir, "brand");
  const run = (queues.get(key) ?? Promise.resolve()).then(work);
  const done = run.then(() => {}, () => {});
  queues.set(key, done);
  // A queue that ran empty is forgotten, so the map does not keep an entry for every brand.
  void done.then(() => {
    if (queues.get(key) === done) queues.delete(key);
  });
  return run;
}

// Written beside the file and renamed over it, so a reader gets the old list or the new one, never half of one.
async function writeAtomic(file: string, content: string): Promise<void> {
  const tmp = `${file}.${randomUUID()}.tmp`;
  try {
    await writeFile(tmp, content);
    await rename(tmp, file);
  } catch (e) {
    await rm(tmp, { force: true });
    throw e;
  }
}

async function writeComments(dir: string, comments: Comment[]): Promise<void> {
  await mkdir(within(dir, "brand"), { recursive: true });
  await writeAtomic(within(dir, "brand", "comments.json"), JSON.stringify(comments, null, 2));
  await writeAtomic(within(dir, "brand", "comments.md"), commentsMarkdown(comments));
}

/** A comment as the owner typed it, or the reason it cannot be kept. */
export function parseComment(body: { section?: unknown; text?: unknown }): { section: string; text: string } | { error: string } {
  const section = typeof body.section === "string" ? body.section.trim() : "";
  const text = typeof body.text === "string" ? body.text.replace(BREAKS, " ").replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim() : "";
  if (!SECTION.test(section)) return { error: "Unknown part of the page." };
  if (!text || text.length > 400) return { error: "Say what is off, in up to 400 characters." };
  return { section, text };
}

export function addComment(dir: string, input: { section: string; text: string }): Promise<Comment> {
  return serial(dir, async () => {
    const comments = await readComments(dir);
    if (comments.filter((c) => c.status === "open").length >= MAX_COMMENTS) throw new Error("This showroom has too many open comments. Resolve some first.");
    const comment: Comment = { id: randomUUID(), ...input, createdAt: new Date().toISOString(), status: "open" };
    // The oldest closed comments make room, so the file stays at the cap; applied ones live on in changes.md.
    const extra = Math.max(0, comments.length + 1 - MAX_COMMENTS);
    const drop = new Set(comments.filter((c) => c.status !== "open").slice(0, extra).map((c) => c.id));
    await writeComments(dir, [...comments.filter((c) => !drop.has(c.id)), comment]);
    return comment;
  });
}

export function updateComment(dir: string, id: string, change: Pick<Comment, "status"> & { version?: string }): Promise<Comment | null> {
  return serial(dir, async () => {
    const comments = await readComments(dir);
    const found = comments.find((c) => c.id === id);
    if (!found) return null;
    const updated: Comment = { ...found, status: change.status, ...(change.version ? { version: change.version } : {}) };
    await writeComments(dir, comments.map((c) => (c.id === id ? updated : c)));
    return updated;
  });
}

/** What a correction needs to know: which part of the brand, then the words. The part goes first, so cutting to length never drops it. */
export const correctionFor = (c: Pick<Comment, "section" | "text">) => `About the ${c.section} part of the brand: ${c.text}`.slice(0, 400);

export function commentsMarkdown(comments: Comment[]): string {
  const open = comments.filter((c) => c.status === "open");
  const done = comments.filter((c) => c.status !== "open");
  const line = (c: Comment) => `- ${c.section}: ${c.text}${c.status === "applied" ? ` (applied in v${c.version})` : c.status === "resolved" ? " (resolved)" : ""}`;
  return `# Comments\n\nNotes the owner left on the showroom. Open ones are not yet part of the brand; treat them as hints, not rules.\n\n## Open\n\n${open.map(line).join("\n") || "None."}\n\n## Done\n\n${done.map(line).join("\n") || "None."}\n`;
}
