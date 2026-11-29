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

// INHERIT_RESEED_HOSTS=<host>,<host> brings only these demo brands back from the seed, folder and versions, and
// leaves every other brand and every private showroom as it is. Once per value, kept in data/.reseed-hosts.
const hostsWith = process.env.INHERIT_RESEED_HOSTS?.trim() || null;
const hostsMarker = path.join(data, ".reseed-hosts");
if (hostsWith && existsSync(path.join(data, "hausstil.sqlite")) && (existsSync(hostsMarker) ? (await readFile(hostsMarker, "utf8")).trim() : null) !== hostsWith) {
  const { BrandStore } = await import("../src/lib/store/db.ts");
  const { BrandSchema } = await import("../src/lib/brand/schema.ts");
  const { validHost } = await import("../src/lib/paths.ts");
  const store = new BrandStore(path.join(data, "hausstil.sqlite"));
  try {
    for (const host of hostsWith.split(",").map((h) => h.trim().toLowerCase())) {
      const from = path.join(root, "seed", "context", host);
      if (!validHost(host) || !existsSync(path.join(from, "brand.json"))) console.log(`${host}: not in the seed, skipped`);
      else if (existsSync(path.join(data, "owners", `${host}.json`))) console.log(`${host}: a private showroom, skipped`);
      else {
        const to = path.join(data, "context", host);
        await rm(to, { recursive: true, force: true });
        await cp(from, to, { recursive: true });
        store.flatten(host, BrandSchema.parse(JSON.parse(await readFile(path.join(to, "brand.json"), "utf8"))));
        console.log(`${host}: brought back from the seed`);
      }
    }
  } finally {
    store.close();
  }
  await writeFile(hostsMarker, hostsWith);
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
