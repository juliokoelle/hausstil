// What a person may add to their build, decided by what a file is, not what it is called, and for pages by where
// they really point. Pure apart from the DNS lookups of assertPublicUrl, so every rule has a test.
import path from "node:path";
import { MAX_IMAGE_BYTES } from "../inside.ts";
import { assertPublicUrl } from "../safe-url.ts";
import { MAX_FILES, MAX_FILE_BYTES, MAX_URLS, MAX_URL_LENGTH, OTHER_SCHEME, REFUSED } from "./rules.ts";
import type { SourceUrl } from "./rules.ts";
import { FILE_ID } from "./store.ts";
import { ZipError, assertDocx } from "./zip.ts";

export type FileKind = "pdf" | "docx" | "image" | "text";
/** What a file turned out to be, with the extension it is stored under (never the one it was sent with). */
export type Admitted = { kind: FileKind; ext: string; mimeType: string };

const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
// Text has no signature: it must decode as UTF-8 and carry one of these extensions.
const TEXT: Record<string, string> = { ".md": "text/markdown", ".txt": "text/plain", ".css": "text/css", ".json": "application/json", ".yaml": "text/yaml", ".yml": "text/yaml" };

const startsWith = (bytes: Buffer, ...head: number[]) => bytes.length >= head.length && head.every((b, i) => bytes[i] === b);
const ascii = (bytes: Buffer, from: number, to: number) => bytes.subarray(from, to).toString("latin1");

/** The file's type by its first bytes, or why it is not let in. */
export function sniff(bytes: Buffer, name: string): Admitted | { error: string } {
  if (ascii(bytes, 0, 5) === "%PDF-") return { kind: "pdf", ext: ".pdf", mimeType: "application/pdf" };
  if (startsWith(bytes, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { kind: "image", ext: ".png", mimeType: "image/png" };
  if (startsWith(bytes, 0xff, 0xd8, 0xff)) return { kind: "image", ext: ".jpg", mimeType: "image/jpeg" };
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP") return { kind: "image", ext: ".webp", mimeType: "image/webp" };
  if (startsWith(bytes, 0x50, 0x4b, 0x03, 0x04)) {
    try {
      assertDocx(bytes);
      return { kind: "docx", ext: ".docx", mimeType: DOCX };
    } catch (e) {
      return { error: e instanceof ZipError ? e.message : "This zip file could not be read." };
    }
  }
  const ext = path.extname(name).toLowerCase();
  if (!TEXT[ext]) return { error: REFUSED.type };
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return { error: "This text file is not UTF-8." };
  }
  return { kind: "text", ext, mimeType: TEXT[ext] };
}

/** Whether a file may be stored, with the status to refuse it with. */
export function admitFile(bytes: Buffer, name: string): { ok: true; file: Admitted } | { ok: false; status: 400 | 413 | 415; error: string } {
  if (bytes.length === 0) return { ok: false, status: 400, error: "This file is empty." };
  if (bytes.length > MAX_FILE_BYTES) return { ok: false, status: 413, error: REFUSED.size };
  const file = sniff(bytes, name);
  if ("error" in file) return { ok: false, status: 415, error: file.error };
  if (file.kind === "image" && bytes.length > MAX_IMAGE_BYTES) return { ok: false, status: 413, error: REFUSED.image };
  return { ok: true, file };
}

/** The files to use with an answer, by the ids the page showed as ready: a list of our own ids, at most MAX_FILES. Null when it is not one. */
export function admitFileIds(raw: unknown): string[] | null {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw) || raw.length > MAX_FILES) return null;
  return raw.every((id) => typeof id === "string" && FILE_ID.test(id)) ? (raw as string[]) : null;
}

/**
 * The name a file is shown and cited by (inside:<name>). Only the last part of a path, no control, format or
 * direction characters, nothing Markdown or a prompt reads as syntax, at most 80 characters with the extension kept.
 * The file itself is stored under an id of our own.
 */
export function cleanName(raw: string, fallbackExt = ""): string {
  const base = raw.split(/[\\/]/).pop() ?? "";
  const clean = base
    .normalize("NFC")
    .replace(/[\p{Cc}\p{Cf}]/gu, "")
    .replace(/[^\p{L}\p{M}\p{N} .()-]+/gu, "-")
    .replace(/\s+/g, " ")
    .replace(/^[\s.-]+/, "")
    .trim();
  const chars = [...clean];
  if (chars.length > 80) {
    const ext = path.extname(clean).length <= 10 ? path.extname(clean) : "";
    return `${chars.slice(0, 80 - ext.length).join("").trimEnd()}${ext}`;
  }
  return clean || `file${fallbackExt}`;
}

/**
 * The reference pages an answer names: at most three, each with a public http or https address and marked style or
 * content. Addresses come back as the server will open them; the same page named twice counts once.
 */
export async function admitUrls(raw: unknown): Promise<{ ok: true; urls: SourceUrl[] } | { ok: false; error: string }> {
  if (raw === undefined || raw === null) return { ok: true, urls: [] };
  if (!Array.isArray(raw)) return { ok: false, error: "Send the pages as a list." };
  if (raw.length > MAX_URLS) return { ok: false, error: `At most ${MAX_URLS} pages.` };
  const asked: SourceUrl[] = [];
  for (const item of raw as unknown[]) {
    const { url, as } = (item && typeof item === "object" ? item : {}) as { url?: unknown; as?: unknown };
    if (typeof url !== "string" || !url.trim() || url.length > MAX_URL_LENGTH) return { ok: false, error: "Each page needs a web address." };
    if (as !== "style" && as !== "content") return { ok: false, error: "Mark each page as style or content." };
    if (OTHER_SCHEME.test(url.trim())) return { ok: false, error: `${url.trim().slice(0, 60)}: only http and https pages can be read.` };
    asked.push({ url: url.trim(), as });
  }
  const checked = await Promise.all(asked.map((u) => assertPublicUrl(u.url).then((url) => ({ url, as: u.as }), (e: Error) => ({ error: `${u.url.slice(0, 60)}: ${e.message}` }))));
  const failed = checked.find((c) => "error" in c);
  if (failed && "error" in failed) return { ok: false, error: failed.error };
  const urls = checked as SourceUrl[];
  return { ok: true, urls: urls.filter((u, i) => urls.findIndex((v) => v.url === u.url) === i) };
}
