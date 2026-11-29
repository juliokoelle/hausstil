import { loadRepo } from "@/lib/repo.ts";
import { repoDir } from "@/lib/pipeline.ts";
import { studioCandidates } from "@/lib/mascot-studio.ts";
import { isSafeGradient } from "@/lib/brand/schema.ts";
import { readFile } from "node:fs/promises";
import { within } from "@/lib/paths.ts";
import type { GuidelineFile } from "@/lib/guideline.ts";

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
  const guide = await readFile(within(repoDir(host), "brand", "guideline.json"), "utf8").then((x) => JSON.parse(x) as GuidelineFile, () => null);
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
      // What looks intentional, what drifts and what conflicts, for the start page's audit panel.
      audit: brand.audit.map((a) => ({ kind: a.kind, finding: a.finding })),
      taste: brand.taste.map((t) => ({ axis: t.axis, label: t.label })),
      // Each taste question as it was asked: both options with the preview a person saw, and the side they chose.
      tastePairs: (repo.tastePairs ?? []).map((p) => {
        const side = (id: "a" | "b") => {
          const o = p.options.find((x) => x.id === id);
          return o ? { label: o.label, description: o.description, rule: o.rule, preview: o.preview } : null;
        };
        return { axis: p.axis, ask: p.ask, chosen: brand.taste.find((t) => t.axis === p.axis)?.choice ?? null, a: side("a"), b: side("b") };
      }),
      mascot: brand.assets.mascot ? { name: brand.assets.mascot.name, concept: visuals?.mascot.concept ?? "", image: brand.assets.mascot.images[0] ? file(brand.assets.mascot.images[0].path) : null } : null,
      characters: candidates.map((c) => ({ name: c.name, image: file(c.file!), note: c.note ?? null, refinedFrom: c.from ?? null })),
      pictures: (visuals?.visuals ?? []).filter((v) => !v.error).map((v) => ({ title: v.title, kind: v.kind, image: file(`brand/${v.file}`) })),
      guideline: guide
        ? {
            claim: guide.guideline.core.claim,
            claimIsTheirs: guide.guideline.core.claimIsTheirs,
            idea: guide.guideline.core.idea,
            values: guide.guideline.core.values.map((v) => ({ name: v.name, meaning: v.meaning })),
            register: guide.guideline.core.register,
            verdict: guide.guideline.core.verdict,
            colorJobs: guide.guideline.color.roles.map((c) => ({ hex: c.hex, name: c.name, job: c.job, never: c.never })),
            ratio: guide.guideline.color.ratio,
            typeLevels: guide.guideline.type.levels,
            voice: { character: guide.guideline.voice.character, banned: guide.guideline.voice.banned, examples: guide.guideline.voice.examples },
            not: guide.guideline.not,
          }
        : null,
      concept: guide?.concept
        ? {
            derivation: guide.concept.derivation,
            forms: guide.concept.forms,
            rules: guide.concept.rules,
            states: guide.concept.states.map((st) => ({ name: st.name, when: st.when, image: guide.states.find((x) => x.name === st.name)?.file ? file(guide.states.find((x) => x.name === st.name)!.file) : null })),
          }
        : null,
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
