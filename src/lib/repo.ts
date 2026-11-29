// Read a generated context repository from disk, safely.
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { BrandSchema } from "./brand/schema.ts";
import type { Brand } from "./brand/schema.ts";
import { CompanyContextSchema } from "./context/schema.ts";
import type { CompanyContext } from "./context/schema.ts";
import { DATA_DIR, repoDir } from "./pipeline.ts";
import { originsFor } from "./provenance.ts";
import { validHost, within } from "./paths.ts";
import type { Origins } from "./provenance.ts";
import type { TastePair } from "./taste.ts";
import { BrandStore } from "./store/db.ts";

export type VisualsIndex = {
  mascot: {
    name: string;
    concept: string;
    personality: string;
    why?: string;
    comment?: string;
    chosen?: string;
    options?: { id: string; name: string; concept: string; why: string; file: string | null }[];
  };
  visuals: { id: string; title: string; kind: string; request: string; basedOn: string; checkScore: number | null; error?: string; file: string }[];
};

export type RepoSummary = { host: string; name: string; oneLine: string; version: string; colors: string[]; updatedAt: string };


export { validHost };

export async function listRepos(): Promise<RepoSummary[]> {
  const root = path.join(DATA_DIR, "context");
  const hosts = await readdir(root).catch(() => [] as string[]);
  const out: RepoSummary[] = [];
  for (const host of hosts.filter(validHost)) {
    try {
      const file = within(root, host, "brand.json");
      const brand = BrandSchema.parse(JSON.parse(await readFile(file, "utf8")));
      out.push({ host, name: brand.identity.name, oneLine: brand.identity.oneLine, version: brand.version, colors: brand.tokens.colors.map((c) => c.hex), updatedAt: (await stat(file)).mtime.toISOString() });
    } catch {
      // incomplete repository, skip
    }
  }
  return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function loadRepo(host: string): Promise<{
  brand: Brand;
  company: CompanyContext;
  visuals: VisualsIndex | null;
  files: string[];
  hasScreenshot: boolean;
  versions: { version: string; createdAt: string }[];
  changes: { version: string; instruction: string; summary: string }[];
  origins: Origins;
  tastePairs: TastePair[] | null;
} | null> {
  if (!validHost(host)) return null;
  const dir = repoDir(host);
  try {
    const brand = BrandSchema.parse(JSON.parse(await readFile(within(dir, "brand.json"), "utf8")));
    const company = CompanyContextSchema.parse(JSON.parse(await readFile(within(dir, "company.json"), "utf8")));
    const visuals = await readFile(within(dir, "visuals.json"), "utf8").then((t) => JSON.parse(t) as VisualsIndex, () => null);
    const all = await walk(dir);
    const files = all.filter((f) => f.endsWith(".md")).sort();
    const hasScreenshot = all.includes("screenshot.png");
    const store = new BrandStore(path.join(DATA_DIR, "hausstil.sqlite"));
    // Only this host's versions: another host with the same first label can share the slug (store/db.ts).
    const versions = store.versions(brand.identity.slug, host);
    const history = [...versions].reverse().map((v) => store.get(brand.identity.slug, v.version)).filter((b): b is Brand => b !== null);
    store.close();
    const changes = parseChanges(await readFile(within(dir, "changes.md"), "utf8").catch(() => ""));
    const origins = originsFor(brand, history, changes);
    const tastePairs = await readFile(within(dir, "brand", "taste.json"), "utf8").then((t) => (JSON.parse(t) as { pairs: TastePair[] }).pairs, () => null);
    return { brand, company, visuals, files, hasScreenshot, versions, changes, origins, tastePairs };
  } catch {
    return null;
  }
}

/** Entries of changes.md: "## v1.7 · date", "- Correction: "...", "- summary". */
export function parseChanges(md: string): { version: string; instruction: string; summary: string }[] {
  return md
    .split(/\n## /)
    .slice(1)
    .map((block) => {
      const version = block.match(/^v(\d+\.\d+)/)?.[1] ?? "";
      // Up to the last quote of the line, so quotes inside a correction do not cut it.
      const instruction = block.match(/- Correction: "(.*)"$/m)?.[1] ?? "";
      const summary = block.split("\n").filter((l) => l.startsWith("- ") && !l.startsWith("- Correction:")).map((l) => l.slice(2)).join(" ");
      return { version, instruction, summary };
    })
    .filter((c) => c.version);
}

async function walk(dir: string, base = dir): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const out: string[] = [];
  for (const e of entries) {
    const full = within(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full, base)));
    else out.push(path.relative(base, full));
  }
  return out;
}

// .css for brand/tokens.css and brand/tailwind.css, which the skill names as the files to build from.
const TYPES: Record<string, string> = { ".md": "text/markdown; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".json": "application/json; charset=utf-8", ".css": "text/css; charset=utf-8" };

// Comments are the owner's notes on the showroom, not part of the brand (src/lib/comments.ts).
const OWNER_ONLY = new Set(["brand/comments.json", "brand/comments.md"]);

/** Only the owner or the admin may read these. Folded like a Mac's disk folds names (case, "ſ" as "s"). */
export const isOwnerOnly = (rel: string) => OWNER_ONLY.has(rel.split(path.sep).join("/").normalize("NFKC").toLowerCase());

/** Resolve a file inside a repository; refuses anything that escapes it, and owner-only files unless authorized. */
export async function readRepoFile(host: string, rel: string, { authorized = false }: { authorized?: boolean } = {}): Promise<{ body: Buffer; type: string } | null> {
  if (!validHost(host)) return null;
  const dir = repoDir(host);
  const full = path.resolve(dir, rel);
  if (!full.startsWith(dir + path.sep)) return null;
  // Checked on the resolved path: "brand/./comments.json" and "company/../brand/comments.md" are the same files.
  if (!authorized && isOwnerOnly(path.relative(dir, full))) return null;
  const type = TYPES[path.extname(full)];
  if (!type) return null;
  try {
    return { body: await readFile(full), type };
  } catch {
    return null;
  }
}
