// Runs before the server starts: an empty data folder (a new volume) gets the demo brands.
// A folder that already holds a version store is left alone.
import { cp, mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const data = path.join(root, "data");
// INHERIT_RESEED=<value> replaces the data with the seed once, e.g. after the demo brands were finished. The value
// is kept in data/.reseed: Docker keeps a container's variables over a restart, and a restart must not wipe what
// was built since. Only a new value reseeds again.
const reseedWith = process.env.INHERIT_RESEED?.trim() || null;
const marker = path.join(data, ".reseed");
const reseed = reseedWith !== null && (existsSync(marker) ? (await readFile(marker, "utf8")).trim() : null) !== reseedWith;
if (existsSync(path.join(data, "hausstil.sqlite")) && !reseed) {
  console.log("data/ already has brands, seed skipped");
} else if (existsSync(path.join(root, "seed", "hausstil.sqlite"))) {
  // The data folder is a volume mount: empty it, never remove the folder itself.
  if (reseed) {
    await mkdir(data, { recursive: true });
    for (const entry of await readdir(data)) await rm(path.join(data, entry), { recursive: true, force: true });
  }
  await cp(path.join(root, "seed"), data, { recursive: true });
  if (reseedWith !== null) await writeFile(marker, reseedWith);
  console.log("data/ seeded with the demo brands");
}

// A rebuild that a restart cut short: the finished brand from before comes back (see src/lib/previous.ts).
const previous = path.join(data, "previous");
if (existsSync(previous)) {
  for (const host of await readdir(previous)) {
    const out = path.join(data, "context", host);
    if (existsSync(path.join(out, "brand.json"))) {
      await rm(path.join(previous, host), { recursive: true, force: true });
    } else {
      await rm(out, { recursive: true, force: true });
      await rename(path.join(previous, host), out);
      console.log(`restored ${host} after an interrupted rebuild`);
    }
  }
}

// A person's own files from a build that a restart cut short (src/lib/sources/store.ts). No run is active before the
// server starts, so they belong to no one and go now, not when someone starts the next build.
await rm(path.join(data, "run-sources"), { recursive: true, force: true });
