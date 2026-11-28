import { loadRepo } from "@/lib/repo.ts";
import { repoDir } from "@/lib/pipeline.ts";
import { studioCandidates } from "@/lib/mascot-studio.ts";
import { isSafeGradient } from "@/lib/brand/schema.ts";

export const runtime = "nodejs";

// What the website shows about one brand, read live: so what a person picks in the studio is what the site shows.
// The one-pager is previewed on port 8830 while it is being built; only that origin may read this cross-origin.
const PREVIEW_ORIGINS = new Set(["http://localhost:8830", "http://127.0.0.1:8830"]);

export async function GET(request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  const origin = request.headers.get("origin");
  const cors: Record<string, string> = origin && PREVIEW_ORIGINS.has(origin) && process.env.NODE_ENV !== "production" ? { "Access-Control-Allow-Origin": origin } : {};
  const repo = await loadRepo(host);
  if (!repo) return Response.json({ error: "Unknown brand." }, { status: 404, headers: cors });
  const { brand, company, visuals, origins } = repo;
  const file = (p: string) => `/api/brands/${host}/file?path=${encodeURIComponent(p)}&v=${brand.version}`;
  const logo = brand.assets.logos[0];
  const label = (hex: string) => {
    const o = origins.colors[hex.toLowerCase()];
    return !o || o.kind === "site" ? "From the site" : o.kind === "inside" ? "From their files" : o.kind === "taste" ? `Taste: ${o.label}` : `Correction v${o.version}`;
  };
  const candidates = (await studioCandidates(repoDir(host), visuals)).filter((c) => c.file && c.round > 0);
  return Response.json(
    {
      host,
      name: brand.identity.name,
      oneLine: brand.identity.oneLine,
      version: brand.version,
      url: `/b/${host}`,
      logo: logo?.svg ? `data:image/svg+xml;utf8,${encodeURIComponent(logo.svg)}` : logo?.src ?? null,
      colors: brand.tokens.colors.map((c) => ({ hex: c.hex, name: c.name, role: c.role, origin: label(c.hex) })),
      gradients: brand.tokens.gradients.filter((g) => isSafeGradient(g.css)),
      fonts: [...new Set(brand.tokens.typography.families.map((f) => f.name.split(",")[0].replace(/["']/g, "").trim()))],
      voice: brand.voice.traits,
      taste: brand.taste.map((t) => ({ axis: t.axis, label: t.label })),
      mascot: brand.assets.mascot ? { name: brand.assets.mascot.name, concept: visuals?.mascot.concept ?? "", image: brand.assets.mascot.images[0] ? file(brand.assets.mascot.images[0].path) : null } : null,
      characters: candidates.map((c) => ({ name: c.name, image: file(c.file!), note: c.note ?? null, refinedFrom: c.from ?? null })),
      pictures: (visuals?.visuals ?? []).filter((v) => !v.error).map((v) => ({ title: v.title, kind: v.kind, image: file(`brand/${v.file}`) })),
      counts: {
        rules: brand.rules.length,
        audit: brand.audit.length,
        products: company.products.length,
        competitors: company.positioning.competitors.length,
        openQuestions: company.openQuestions.length,
        versions: repo.versions.length,
      },
    },
    { headers: cors },
  );
}
