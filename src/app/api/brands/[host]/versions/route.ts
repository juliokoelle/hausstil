import path from "node:path";
import { loadRepo } from "@/lib/repo.ts";
import { DATA_DIR, hostOf } from "@/lib/pipeline.ts";
import { saveBrandChange } from "@/lib/repo-write.ts";
import { BrandStore } from "@/lib/store/db.ts";
import { BRAND_BUSY, lockBrand } from "@/lib/brand-lock.ts";

export const runtime = "nodejs";

// Restore an earlier version: it comes back as a new version, so nothing in between is lost.
export async function POST(request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  let body: { version?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON." }, { status: 400 });
  }
  const version = typeof body.version === "string" && /^\d{1,4}\.\d{1,4}$/.test(body.version) ? body.version : null;
  if (!version) return Response.json({ error: "Name a version." }, { status: 400 });
  // A restore is a brand change: it holds the brand's lock from before the brand is read.
  const release = lockBrand(host);
  if (!release) return Response.json({ error: BRAND_BUSY }, { status: 409 });
  try {
    const repo = await loadRepo(host);
    if (!repo) return Response.json({ error: "Unknown brand." }, { status: 404 });
    const store = new BrandStore(path.join(DATA_DIR, "hausstil.sqlite"));
    const old = store.get(repo.brand.identity.slug, version);
    store.close();
    // Hosts that share a first label share a slug; a version built from another host's site is no version of this one.
    if (!old || hostOf(old.identity.sourceUrl) !== host) return Response.json({ error: "No such version." }, { status: 404 });
    const saved = await saveBrandChange(host, old, { instruction: `Restore v${version}`, summary: `The brand is back to v${version}; every version in between stays in the history.` });
    return Response.json({ version: saved.version });
  } finally {
    release();
  }
}
