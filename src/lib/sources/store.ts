// The files a person adds to one build. They belong to that run alone: kept in data/run-sources/<runId>/ under ids
// of our own, never next to the company's inside sources (data/inside/<host>/), which every later build of that host
// reads, and removed as soon as the build has read them or goes on without them; at the latest when the run ends,
// whether it finished or failed, and at the next server start after a restart (scripts/seed.ts).
import { randomUUID } from "node:crypto";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { within } from "../paths.ts";
import type { Admitted, FileKind } from "./admit.ts";

/** A file as the run keeps it. `name` is only for showing and citing; `ready` once it is written in full. */
export type OwnFile = { id: string; name: string; kind: FileKind; mimeType: string; size: number; path: string; ready: boolean };

export const FILE_ID = /^[0-9a-f-]{36}$/;
const RUN_ID = /^[0-9a-f-]{36}$/;

export const runSourcesRoot = () => path.join(process.cwd(), "data", "run-sources");

export function runSourcesDir(runId: string): string {
  if (!RUN_ID.test(runId)) throw new Error("Not a run id");
  return within(runSourcesRoot(), runId);
}

/** A new file of this run, not written yet: its id and its place, from nothing the person sent but its type. */
export function newRunFile(runId: string, name: string, size: number, type: Admitted): OwnFile {
  const id = randomUUID();
  return { id, name, kind: type.kind, mimeType: type.mimeType, size, path: within(runSourcesDir(runId), `${id}${type.ext}`), ready: false };
}

/** Write it once; only this process's user may open the folder and the file. */
export async function writeRunFile(file: OwnFile, bytes: Buffer): Promise<void> {
  await mkdir(path.dirname(file.path), { recursive: true, mode: 0o700 });
  await writeFile(file.path, bytes, { flag: "wx", mode: 0o600 });
}

export const removeRunFile = (file: OwnFile) => rm(file.path, { force: true });

export const removeRunSources = (runId: string) => rm(runSourcesDir(runId), { recursive: true, force: true });

/**
 * Folders that a process stopped in the middle of a run left behind. Only one run is ever active, so when a run
 * starts, every folder but its own is one of them.
 */
export async function sweepRunSources(keep?: string): Promise<void> {
  const root = runSourcesRoot();
  const names = await readdir(root).catch(() => [] as string[]);
  await Promise.all(names.filter((n) => n !== keep).map((n) => rm(within(root, n), { recursive: true, force: true })));
}
