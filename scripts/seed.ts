// Runs before the server starts: an empty data folder (a new volume) gets the demo brands.
// A folder that already holds a version store is left alone.
import { cp, mkdir, readdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const data = path.join(root, "data");
// INHERIT_RESEED=1 replaces the data with the seed once, e.g. after the demo brands were finished.
const reseed = process.env.INHERIT_RESEED === "1";
if (existsSync(path.join(data, "hausstil.sqlite")) && !reseed) {
  console.log("data/ already has brands, seed skipped");
} else if (existsSync(path.join(root, "seed", "hausstil.sqlite"))) {
  // The data folder is a volume mount: empty it, never remove the folder itself.
  if (reseed) {
    await mkdir(data, { recursive: true });
    for (const entry of await readdir(data)) await rm(path.join(data, entry), { recursive: true, force: true });
  }
  await cp(path.join(root, "seed"), data, { recursive: true });
  console.log("data/ seeded with the demo brands");
}
