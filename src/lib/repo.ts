// Read a generated context repository from disk, safely.
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { BrandSchema } from "./brand/schema.ts";
import type { Brand } from "./brand/schema.ts";
import { CompanyContextSchema } from "./context/schema.ts";
import type { CompanyContext } from "./context/schema.ts";
import { DATA_DIR, repoDir } from "./pipeline.ts";
import { originsFor } from "./provenance.ts";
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

const HOST_RE = /^[a-z0-9.-]+$/;

export function validHost(host: string): boolean {
  return HOST_RE.test(host) && !host.includes("..");
}

export async function listRepos(): Promise<RepoSummary[]> {
  const root = path.join(DATA_DIR, "context");
  const hosts = await readdir(root).catch(() => [] as string[]);
  const out: RepoSummary[] = [];
  for (const host of hosts.filter(validHost)) {
    try {
      const file = path.join(root, host, "brand.json");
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
    const brand = BrandSchema.parse(JSON.parse(await readFile(path.join(dir, "brand.json"), "utf8")));
    const company = CompanyContextSchema.parse(JSON.parse(await readFile(path.join(dir, "company.json"), "utf8")));
    const visuals = await readFile(path.join(dir, "visuals.json"), "utf8").then((t) => JSON.parse(t) as VisualsIndex, () => null);
    const all = await walk(dir);
    const files = all.filter((f) => f.endsWith(".md")).sort();
    const hasScreenshot = all.includes("screenshot.png");
    const store = new BrandStore(path.join(DATA_DIR, "hausstil.sqlite"));
    const versions = store.versions(brand.identity.slug);
    const history = [...versions].reverse().map((v) => store.get(brand.identity.slug, v.version)).filter((b): b is Brand => b !== null);
    store.close();
    const changes = parseChanges(await readFile(path.join(dir, "changes.md"), "utf8").catch(() => ""));
    const origins = originsFor(brand, history, changes);
    const tastePairs = await readFile(path.join(dir, "brand", "taste.json"), "utf8").then((t) => (JSON.parse(t) as { pairs: TastePair[] }).pairs, () => null);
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
      const instruction = block.match(/- Correction: "([^"]*)"/)?.[1] ?? "";
      const summary = block.split("\n").filter((l) => l.startsWith("- ") && !l.startsWith("- Correction:")).map((l) => l.slice(2)).join(" ");
      return { version, instruction, summary };
    })
    .filter((c) => c.version);
}

async function walk(dir: string, base = dir): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const out: string[] = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full, base)));
    else out.push(path.relative(base, full));
  }
  return out;
}

const TYPES: Record<string, string> = { ".md": "text/markdown; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".json": "application/json; charset=utf-8" };

/** Resolve a file inside a repository; refuses anything that escapes it. */
export async function readRepoFile(host: string, rel: string): Promise<{ body: Buffer; type: string } | null> {
  if (!validHost(host)) return null;
  const dir = repoDir(host);
  const full = path.resolve(dir, rel);
  if (!full.startsWith(dir + path.sep)) return null;
  const type = TYPES[path.extname(full)];
  if (!type) return null;
  try {
    return { body: await readFile(full), type };
  } catch {
    return null;
  }
}
