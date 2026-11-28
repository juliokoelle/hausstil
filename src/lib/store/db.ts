// Local brand store. Every save is a new immutable version; nothing is overwritten.
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { BrandSchema, bumpVersion } from "../brand/schema.ts";
import type { Brand } from "../brand/schema.ts";

export class BrandStore {
  private db: DatabaseSync;

  constructor(file = path.join(process.cwd(), "data", "hausstil.sqlite")) {
    if (file !== ":memory:") mkdirSync(path.dirname(file), { recursive: true });
    this.db = new DatabaseSync(file);
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS brands (
        slug TEXT NOT NULL,
        version TEXT NOT NULL,
        parent_version TEXT,
        json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        PRIMARY KEY (slug, version)
      )
    `);
  }

  /** Validate and store a brand exactly as given. */
  insert(brand: Brand): Brand {
    const valid = BrandSchema.parse(brand);
    this.db
      .prepare("INSERT INTO brands (slug, version, parent_version, json, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(valid.identity.slug, valid.version, valid.parentVersion, JSON.stringify(valid), valid.createdAt);
    return valid;
  }

  /** Forget every version of a brand; used only to publish a finished demo brand as one first version. */
  forget(slug: string): void {
    this.db.prepare("DELETE FROM brands WHERE slug = ?").run(slug);
  }

  /** Store a changed brand as the next version of the latest one. */
  saveNewVersion(changed: Brand): Brand {
    const latest = this.latest(changed.identity.slug);
    if (!latest) return this.insert({ ...changed, version: "1.0", parentVersion: null, createdAt: new Date().toISOString() });
    return this.insert({
      ...changed,
      version: bumpVersion(latest.version),
      parentVersion: latest.version,
      createdAt: new Date().toISOString(),
    });
  }

  latest(slug: string): Brand | null {
    const rows = this.db.prepare("SELECT json FROM brands WHERE slug = ?").all(slug) as { json: string }[];
    if (rows.length === 0) return null;
    const brands = rows.map((r) => BrandSchema.parse(JSON.parse(r.json)));
    return brands.sort((a, b) => compareVersions(b.version, a.version))[0];
  }

  get(slug: string, version: string): Brand | null {
    const row = this.db.prepare("SELECT json FROM brands WHERE slug = ? AND version = ?").get(slug, version) as { json: string } | undefined;
    return row ? BrandSchema.parse(JSON.parse(row.json)) : null;
  }

  versions(slug: string): { version: string; parentVersion: string | null; createdAt: string }[] {
    const rows = this.db
      .prepare("SELECT version, parent_version AS parentVersion, created_at AS createdAt FROM brands WHERE slug = ?")
      .all(slug) as { version: string; parentVersion: string | null; createdAt: string }[];
    return rows.sort((a, b) => compareVersions(b.version, a.version));
  }

  slugs(): string[] {
    return (this.db.prepare("SELECT DISTINCT slug FROM brands ORDER BY slug").all() as { slug: string }[]).map((r) => r.slug);
  }

  close(): void {
    this.db.close();
  }
}

export function compareVersions(a: string, b: string): number {
  const [aMaj, aMin] = a.split(".").map(Number);
  const [bMaj, bMin] = b.split(".").map(Number);
  return aMaj - bMaj || aMin - bMin;
}
