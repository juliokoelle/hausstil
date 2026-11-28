import { loadRepo } from "@/lib/repo.ts";
import { repoDir } from "@/lib/pipeline.ts";
import { touchpointsFor } from "@/lib/touchpoints.ts";
import { chargeLater } from "@/lib/spend.ts";

export const runtime = "nodejs";

// The brand at work: stored copy, rewritten when voice, rules or taste changed.
// A rewrite is charged when one really starts, not on every view; once the budget is used up the stored copy stays.
export async function GET(request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  const repo = await loadRepo(host);
  if (!repo) return Response.json({ error: "Unknown brand." }, { status: 404 });
  const budget = chargeLater(request, host, "touchpoints");
  try {
    return Response.json(await touchpointsFor(repoDir(host), repo.brand, repo.company, { write: request.headers.get("x-inherit-authorized") === "1" && budget.take }));
  } catch (e) {
    return budget.refused() ?? Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
