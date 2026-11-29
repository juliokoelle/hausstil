// What a person may add to one build as their own sources, and the question that asks for them. Shared by the
// build page and the server, so both say the same; the server checks everything again (src/lib/sources/admit.ts).
import type { Question } from "../pipeline.ts";

/** Files per build, and how large one may be. Images are smaller still: as large as an inside image may be (src/lib/inside.ts, a test keeps them equal). */
export const MAX_FILES = 8;
export const MAX_FILE_BYTES = 8 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
/** Reference pages per build. */
export const MAX_URLS = 3;
export const MAX_URL_LENGTH = 300;

/** What the file picker offers. The server goes by a file's bytes, not by its name. */
export const ACCEPT = [".pdf", ".docx", ".png", ".jpg", ".jpeg", ".webp", ".md", ".txt", ".css", ".json", ".yaml", ".yml"];
const IMAGES = [".png", ".jpg", ".jpeg", ".webp"];

/** Why a file is not let in, in the same words on the page and from the server. */
export const REFUSED = {
  type: "This type of file is not supported. Use PDF, Word (.docx), PNG, JPEG, WebP or a text file.",
  size: "Files can be at most 8 MB.",
  image: "Images can be at most 4 MB.",
  count: `At most ${MAX_FILES} files per build.`,
};

/**
 * What the page refuses before a file goes up, by its name and size, so nobody waits for an upload that cannot
 * pass (a dropped file skips the picker's list). Null when it may go up; the server still decides by the bytes.
 */
export function refusedBefore(file: { name: string; size: number }): string | null {
  const ext = /\.[^./\\]+$/.exec(file.name)?.[0].toLowerCase() ?? "";
  if (!ACCEPT.includes(ext)) return REFUSED.type;
  if (file.size > MAX_FILE_BYTES) return REFUSED.size;
  return IMAGES.includes(ext) && file.size > MAX_IMAGE_BYTES ? REFUSED.image : null;
}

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
