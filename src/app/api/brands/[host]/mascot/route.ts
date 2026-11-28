import { readFile, writeFile } from "node:fs/promises";
import { svgToPng } from "@/lib/svg-png.ts";
import { loadRepo } from "@/lib/repo.ts";
import type { VisualsIndex } from "@/lib/repo.ts";
import { repoDir } from "@/lib/pipeline.ts";
import { within } from "@/lib/paths.ts";
import { saveBrandChange } from "@/lib/repo-write.ts";
import { loadCandidates, planIdeas, refineCandidate, renderIdeas, studioCandidates } from "@/lib/mascot-studio.ts";
import { BRAND_BUSY, lockBrand } from "@/lib/brand-lock.ts";
import { charge } from "@/lib/spend.ts";

export const runtime = "nodejs";

const busy = new Set<string>();

type StudioRequest = { action?: unknown; id?: unknown; note?: unknown };

export async function GET(_request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  const repo = await loadRepo(host);
  if (!repo) return Response.json({ error: "Unknown brand." }, { status: 404 });
  return Response.json({ candidates: await studioCandidates(repoDir(host), repo.visuals), current: repo.brand.assets.mascot?.images[0]?.path ?? null });
}

// Switch the mascot, refine one with a note, or ask for three new ideas.
export async function POST(request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  let body: StudioRequest;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON." }, { status: 400 });
  }
  // Switching saves a new brand version, so it holds the brand's lock from before the brand is read.
  // Ideas and refinements save no version and do not wait for corrections.
  const release = body.action === "use" ? lockBrand(host) : () => {};
  if (!release) return Response.json({ error: BRAND_BUSY }, { status: 409 });
  try {
    return await studio(request, host, body);
  } finally {
    release();
  }
}

async function studio(request: Request, host: string, body: StudioRequest): Promise<Response> {
  const repo = await loadRepo(host);
  if (!repo) return Response.json({ error: "Unknown brand." }, { status: 404 });
  const note = typeof body.note === "string" ? body.note.trim().slice(0, 300) : "";
  const id = typeof body.id === "string" && /^r\d{1,3}-\d$/.test(body.id) ? body.id : null;
  if (busy.has(host)) return Response.json({ error: "The studio is still working on the last request." }, { status: 409 });
  busy.add(host);
  try {
    const dir = repoDir(host);
    if (body.action === "ideas") {
      const over = charge(request, host, "ideas");
      if (over) return over;
      const logo = repo.brand.assets.logos[0]?.svg;
      const refs = {
        logoPng: logo ? await svgToPng(logo, 256).catch(() => null) : null,
        screenshot: await readFile(within(dir, "screenshot.png")).catch(() => null),
      };
      const ideas = await planIdeas(repo.brand, repo.company, await loadCandidates(dir), note || undefined, refs);
      await renderIdeas(dir, repo.brand, ideas, note || undefined);
    } else if (body.action === "refine") {
      if (!id || !note) return Response.json({ error: "Pick a character and say what to change." }, { status: 400 });
      const over = charge(request, host, "refine");
      if (over) return over;
      await refineCandidate(dir, repo.brand, id, note);
    } else if (body.action === "use") {
      const pick = (await studioCandidates(repoDir(host), repo.visuals)).find((c) => c.id === id && c.file);
      if (!pick?.file) return Response.json({ error: "Pick a character first." }, { status: 400 });
      const brand = { ...repo.brand, assets: { ...repo.brand.assets, mascot: { name: pick.name, personality: pick.personality || repo.brand.assets.mascot?.personality || "", images: [{ expression: "main", path: pick.file }] } } };
      const saved = await saveBrandChange(host, brand, { instruction: `Use ${pick.name} as the mascot`, summary: `${pick.name} (${pick.id}) is now the mascot.` });
      if (repo.visuals) {
        const visuals: VisualsIndex = { ...repo.visuals, mascot: { ...repo.visuals.mascot, name: pick.name, concept: pick.concept, why: pick.why, personality: pick.personality || repo.visuals.mascot.personality, chosen: pick.id } };
        await writeFile(within(dir, "visuals.json"), JSON.stringify(visuals, null, 2));
      }
      return Response.json({ version: saved.version, candidates: await studioCandidates(repoDir(host), repo.visuals), current: pick.file });
    } else {
      return Response.json({ error: "Unknown action." }, { status: 400 });
    }
    return Response.json({ candidates: await studioCandidates(repoDir(host), repo.visuals), current: repo.brand.assets.mascot?.images[0]?.path ?? null });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  } finally {
    busy.delete(host);
  }
}
