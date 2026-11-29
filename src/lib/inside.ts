// Inside sources: a company's own files (design tokens, guidelines, notes, its own mascot).
// They live in data/inside/<host>/ on this machine and win over the public website,
// which is often older than the brand. Nothing outside that folder is read.
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { hostDir, validHost, within } from "./paths.ts";

/** `added` marks a person's own sources for one build (src/lib/sources/): they come first and win over the other files. */
export type Inside = {
  docs: { name: string; text: string; added?: boolean }[];
  images: { name: string; mimeType: string; data: string; added?: boolean }[];
  mascot: { name: string; file: string; mimeType: string } | null;
};

const TEXT = new Set([".md", ".txt", ".css", ".json", ".html", ".svg", ".yaml", ".yml"]);
const IMAGE: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" };
export const MAX_DOC = 20_000;
export const MAX_TEXT = 80_000;
export const MAX_IMAGES = 6;
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export const insideDir = (host: string) => hostDir(path.join(process.cwd(), "data", "inside"), host);

export async function readInside(host: string): Promise<Inside | null> {
  if (!validHost(host)) return null;
  const root = insideDir(host);
  const files = await walk(root, 2).catch(() => []);
  if (!files.length) return null;

  const inside: Inside = { docs: [], images: [], mascot: null };
  let total = 0;
  for (const rel of files.sort()) {
    const ext = path.extname(rel).toLowerCase();
    const full = within(root, rel);
    if (TEXT.has(ext) && total < MAX_TEXT) {
      const text = (await readFile(full, "utf8")).slice(0, MAX_DOC);
      total += text.length;
      inside.docs.push({ name: rel, text });
    } else if (IMAGE[ext] && (await stat(full)).size <= MAX_IMAGE_BYTES) {
      // A file named mascot* is the company's own mascot: used as it is, never redrawn.
      if (!inside.mascot && /^mascot/i.test(path.basename(rel))) inside.mascot = { name: rel, file: full, mimeType: IMAGE[ext] };
      if (inside.images.length < MAX_IMAGES) inside.images.push({ name: rel, mimeType: IMAGE[ext], data: (await readFile(full)).toString("base64") });
    }
  }
  return inside.docs.length || inside.images.length ? inside : null;
}

/** How a prompt names a person's own source, so the model lets it win over the company's other files. */
export const ADDED = "added by a person for this build; where it disagrees with other sources, it wins";

/** For the prompts: every internal file with its name, so facts can cite inside:<name>. */
export function insideText(inside: Inside | null): string {
  if (!inside) return "none";
  return inside.docs.map((d) => `### inside:${d.name}${d.added ? ` (${ADDED})` : ""}\n${d.text}`).join("\n\n");
}

/** inside.md in the repository: every internal file by name, the ones a person added for this build first. */
export function insideIndex(inside: Inside): string {
  const all = [...inside.docs, ...inside.images];
  const names = [...all.filter((f) => f.added), ...all.filter((f) => !f.added)].map((f) => `- inside:${f.name}`).join("\n");
  const added = all.some((f) => f.added) ? " Files added for one build come first and win over the others; the files themselves are not kept." : "";
  return `# Internal sources\n\nThe company's own files. Where they disagree with the website, they win.${added}\n\n${names}\n`;
}

async function walk(dir: string, depth: number, prefix = ""): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const rel = path.join(prefix, entry.name);
    if (entry.isDirectory() && depth > 0) out.push(...(await walk(within(dir, entry.name), depth - 1, rel)));
    else if (entry.isFile()) out.push(rel);
  }
  return out;
}
