// What a person may add to one build as their own sources, and the question that asks for them. Shared by the
// build page and the server, so both say the same; the server checks everything again (src/lib/sources/admit.ts).
import type { Question } from "../pipeline.ts";

/** Files per build, and how large one may be. Images are smaller still (MAX_IMAGE_BYTES in src/lib/inside.ts). */
export const MAX_FILES = 8;
export const MAX_FILE_BYTES = 8 * 1024 * 1024;
/** Reference pages per build. */
export const MAX_URLS = 3;
export const MAX_URL_LENGTH = 300;

/** What the file picker offers. The server goes by a file's bytes, not by its name. */
export const ACCEPT = [".pdf", ".docx", ".png", ".jpg", ".jpeg", ".webp", ".md", ".txt", ".css", ".json", ".yaml", ".yml"];

/** A reference page: a site whose look the person likes, or a page with facts about the company. */
export type SourceUrl = { url: string; as: "style" | "content" };

/** Asked once per build, right after the brand and the company are understood. Skipping it changes nothing. */
export const SOURCES_QUESTION: Question = {
  id: "sources",
  kind: "sources",
  title: "Your own sources",
  options: [
    { id: "use", name: "Use these", concept: "", why: "Files and pages only you have. They win over the website.", personality: "", file: null },
    { id: "skip", name: "Skip", concept: "", why: "The build goes on with the website alone.", personality: "", file: null },
  ],
};

/** A scheme other than http(s): "ftp://", "file:", "javascript:". "acme.com:443/x" is a host and a port, not a scheme. */
export const OTHER_SCHEME = /^(?!https?:)[a-z][a-z0-9+.-]*:(?!\d+(?:[/?#]|$))/i;

/** The address a person typed, as a web address, or null: http or https, no credentials, a host with a dot. The server checks it for real. */
export function webAddress(raw: string): string | null {
  const text = raw.trim();
  if (!text || /\s/.test(text) || OTHER_SCHEME.test(text)) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    return !url.username && !url.password && url.hostname.includes(".") ? url.toString() : null;
  } catch {
    return null;
  }
}
