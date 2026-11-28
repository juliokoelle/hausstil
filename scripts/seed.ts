// Runs before the server starts: an empty data folder (a new volume) gets the demo brands.
// A folder that already holds a version store is left alone.
import { cp } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const data = path.join(root, "data");
if (existsSync(path.join(data, "hausstil.sqlite"))) {
  console.log("data/ already has brands, seed skipped");
} else if (existsSync(path.join(root, "seed", "hausstil.sqlite"))) {
  await cp(path.join(root, "seed"), data, { recursive: true });
  console.log("data/ seeded with the demo brands");
}
