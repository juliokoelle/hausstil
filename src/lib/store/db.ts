// Local brand store. Every save is a new immutable version; nothing is overwritten.
// Versions are keyed by slug. Before slugFor, a slug was only the host's first label, so two hosts
// (acme.com, acme.example.net) can share one: listing and forgetting versions also take the host.
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { BrandSchema, bumpVersion } from "../brand/schema.ts";
import type { Brand } from "../brand/schema.ts";

type VersionRow = { version: string; parentVersion: string | null; createdAt: string; host: string | null };

/** The host a version was built from, named the way pipeline.ts hostOf names it (without "www."). */
const hostOfUrl = (url: string | null) => (url ? URL.parse(url)?.hostname.replace(/^www\./, "") : null) || null;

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

  /**
   * Publish a finished demo brand as its host's only version (scripts/flatten.ts). Another host under the same
   * slug keeps its versions. One transaction: if the new version cannot be stored, nothing is forgotten.
   */
  flatten(host: string, first: Brand): Brand {
    const slug = first.identity.slug;
    const drop = this.db.prepare("DELETE FROM brands WHERE slug = ? AND version = ?");
    this.db.exec("BEGIN");
    try {
      for (const v of this.versions(slug, host)) drop.run(slug, v.version);
      const saved = this.insert(first);
      this.db.exec("COMMIT");
      return saved;
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }
  }

  /**
   * The slug a new build of this host is stored under: its first label, unless versions of another host are
   * stored there. Then it gets one of its own, so two hosts never share a version history.
   */
  slugFor(host: string, preferred: string): string {
    const hash = createHash("sha256").update(host).digest("hex");
    const free = (slug: string) => this.rows(slug).every((r) => r.host === host);
    // A host named after the short form can hold it first; the whole hash is longer than any DNS label.
    return [preferred, `${preferred}-${hash.slice(0, 8)}`].find(free) ?? `${preferred}-${hash}`;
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

  /** Every version under a slug, newest first; with a host, only the ones built from that host. */
  versions(slug: string, host?: string): { version: string; parentVersion: string | null; createdAt: string }[] {
    return this.rows(slug)
      .filter((r) => host === undefined || r.host === host)
      .map(({ host: _h, ...v }) => v)
      .sort((a, b) => compareVersions(b.version, a.version));
  }

  private rows(slug: string): VersionRow[] {
    const rows = this.db
      .prepare("SELECT version, parent_version AS parentVersion, created_at AS createdAt, json_extract(json, '$.identity.sourceUrl') AS sourceUrl FROM brands WHERE slug = ?")
      .all(slug) as (Omit<VersionRow, "host"> & { sourceUrl: string | null })[];
    return rows.map(({ sourceUrl, ...r }) => ({ ...r, host: hostOfUrl(sourceUrl) }));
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
