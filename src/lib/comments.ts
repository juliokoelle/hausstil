// Comments on a showroom: the owner points at a part of the page and says what is off. A comment can be
// applied, which turns it into a correction (a new brand version), or resolved without a change.
// They live next to the brand (brand/comments.json) with a Markdown copy agents can read (brand/comments.md).
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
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
const SECTION = /^[\p{L}\p{N} ,.'&()-]{1,60}$/u;

export async function readComments(dir: string): Promise<Comment[]> {
  return readFile(within(dir, "brand", "comments.json"), "utf8").then((t) => JSON.parse(t) as Comment[], () => []);
}

async function writeComments(dir: string, comments: Comment[]): Promise<void> {
  await mkdir(within(dir, "brand"), { recursive: true });
  await writeFile(within(dir, "brand", "comments.json"), JSON.stringify(comments, null, 2));
  await writeFile(within(dir, "brand", "comments.md"), commentsMarkdown(comments));
}

/** A comment as the owner typed it, or the reason it cannot be kept. */
export function parseComment(body: { section?: unknown; text?: unknown }): { section: string; text: string } | { error: string } {
  const section = typeof body.section === "string" ? body.section.trim() : "";
  const text = typeof body.text === "string" ? body.text.replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim() : "";
  if (!SECTION.test(section)) return { error: "Unknown part of the page." };
  if (!text || text.length > 400) return { error: "Say what is off, in up to 400 characters." };
  return { section, text };
}

export async function addComment(dir: string, input: { section: string; text: string }): Promise<Comment> {
  const comments = await readComments(dir);
  if (comments.length >= MAX_COMMENTS) throw new Error("This showroom has too many comments. Resolve some first.");
  const comment: Comment = { id: randomUUID(), ...input, createdAt: new Date().toISOString(), status: "open" };
  await writeComments(dir, [...comments, comment]);
  return comment;
}

export async function updateComment(dir: string, id: string, change: Pick<Comment, "status"> & { version?: string }): Promise<Comment | null> {
  const comments = await readComments(dir);
  const found = comments.find((c) => c.id === id);
  if (!found) return null;
  const updated: Comment = { ...found, status: change.status, ...(change.version ? { version: change.version } : {}) };
  await writeComments(dir, comments.map((c) => (c.id === id ? updated : c)));
  return updated;
}

/** What a correction needs to know: the words, and which part of the brand they are about. */
export const correctionFor = (c: Pick<Comment, "section" | "text">) => `${c.text} (about the ${c.section} part of the brand)`.slice(0, 400);

export function commentsMarkdown(comments: Comment[]): string {
  const open = comments.filter((c) => c.status === "open");
  const done = comments.filter((c) => c.status !== "open");
  const line = (c: Comment) => `- ${c.section}: ${c.text}${c.status === "applied" ? ` (applied in v${c.version})` : c.status === "resolved" ? " (resolved)" : ""}`;
  return `# Comments\n\nNotes the owner left on the showroom. Open ones are not yet part of the brand; treat them as hints, not rules.\n\n## Open\n\n${open.map(line).join("\n") || "None."}\n\n## Done\n\n${done.map(line).join("\n") || "None."}\n`;
}
