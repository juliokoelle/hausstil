import { existsSync } from "node:fs";
import path from "node:path";
import { listRepos } from "@/lib/repo.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// The public brands, for the website's brand row. A private showroom (data/owners/<host>.json) is never listed.
// The one-pager is previewed on port 8830 while it is being built; only that origin may read this cross-origin.
const PREVIEW_ORIGINS = new Set(["http://localhost:8830", "http://127.0.0.1:8830"]);

export async function GET(request: Request) {
  const origin = request.headers.get("origin");
  const cors: Record<string, string> = origin && PREVIEW_ORIGINS.has(origin) && process.env.NODE_ENV !== "production" ? { "Access-Control-Allow-Origin": origin } : {};
  const owners = path.join(process.cwd(), "data", "owners");
  const brands = (await listRepos())
    .filter((r) => !existsSync(path.join(owners, `${r.host}.json`)))
    .map((r) => ({ host: r.host, name: r.name, version: r.version, updatedAt: r.updatedAt }));
  return Response.json({ brands }, { headers: cors });
}
