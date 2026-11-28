// Usage: node scripts/seed-export.ts
// Copies the local brands (data/context and the version store) into seed/, so a fresh server
// starts with the demo brands. Inside sources (data/inside) stay on this machine.
import { cp, rm } from "node:fs/promises";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
await rm(path.join(root, "seed"), { recursive: true, force: true });
await cp(path.join(root, "data", "context"), path.join(root, "seed", "context"), { recursive: true });
await cp(path.join(root, "data", "hausstil.sqlite"), path.join(root, "seed", "hausstil.sqlite"));
console.log("seed/ updated from data/");
