import { loadRepo } from "@/lib/repo.ts";
import { repoDir } from "@/lib/pipeline.ts";
import { guidelineFor } from "@/lib/guideline.ts";

export const runtime = "nodejs";

// The deep guideline and mascot concept: stored, rewritten when the brand changed (only with access).
export async function GET(request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  const repo = await loadRepo(host);
  if (!repo) return Response.json({ error: "Unknown brand." }, { status: 404 });
  try {
    return Response.json(await guidelineFor(repoDir(host), repo.brand, repo.company, { write: request.headers.get("x-inherit-authorized") === "1" }));
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
