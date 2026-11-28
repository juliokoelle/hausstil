import { loadRepo } from "@/lib/repo.ts";
import { repoDir } from "@/lib/pipeline.ts";
import { guidelineFor } from "@/lib/guideline.ts";
import { chargeLater } from "@/lib/spend.ts";

export const runtime = "nodejs";

// The deep guideline and mascot concept: stored, rewritten when the brand changed (only with access).
// A rewrite is charged when one really starts, not on every view; once the budget is used up the stored one stays.
export async function GET(request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  const repo = await loadRepo(host);
  if (!repo) return Response.json({ error: "Unknown brand." }, { status: 404 });
  const budget = chargeLater(request, host, "guideline");
  try {
    return Response.json(await guidelineFor(repoDir(host), repo.brand, repo.company, { write: request.headers.get("x-inherit-authorized") === "1" && budget.take }));
  } catch (e) {
    return budget.refused() ?? Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
