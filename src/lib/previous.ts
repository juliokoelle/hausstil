// A rebuild never loses a finished brand: the old repository waits in data/previous/<host> until the new
// one has its brand.json, and comes back if the run fails. A restart in between is handled by scripts/seed.ts.
// data/previous lies outside data/context, so the gallery and /b/<host> never show a waiting copy.
import { existsSync } from "node:fs";
import { mkdir, rename, rm } from "node:fs/promises";
import path from "node:path";
import { hostDir, within } from "./paths.ts";

const dataDir = () => path.join(process.cwd(), "data");
const contextDir = (host: string) => hostDir(path.join(dataDir(), "context"), host);
const previousDir = (host: string) => hostDir(path.join(dataDir(), "previous"), host);

/** Before a run writes into data/context/<host>: a finished brand moves aside, anything unfinished goes. */
export async function setAside(host: string): Promise<void> {
  const out = contextDir(host);
  if (existsSync(within(out, "brand.json"))) {
    const prev = previousDir(host);
    await rm(prev, { recursive: true, force: true });
    await mkdir(path.dirname(prev), { recursive: true });
    await rename(out, prev);
  } else {
    await rm(out, { recursive: true, force: true });
  }
}

/** After a failed run: the brand from before returns, unless the new one got as far as its brand.json. */
export async function restorePrevious(host: string): Promise<boolean> {
  const out = contextDir(host);
  const prev = previousDir(host);
  if (!existsSync(prev)) return false;
  if (existsSync(within(out, "brand.json"))) {
    await rm(prev, { recursive: true, force: true });
    return false;
  }
  await rm(out, { recursive: true, force: true });
  await rename(prev, out);
  return true;
}

/** The new brand is complete: the old copy is no longer needed. */
export async function dropPrevious(host: string): Promise<void> {
  await rm(previousDir(host), { recursive: true, force: true });
}
