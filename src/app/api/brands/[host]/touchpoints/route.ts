import { loadRepo } from "@/lib/repo.ts";
import { repoDir } from "@/lib/pipeline.ts";
import { touchpointsFor } from "@/lib/touchpoints.ts";

export const runtime = "nodejs";

// The brand at work: stored copy, rewritten when voice, rules or taste changed.
export async function GET(request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  const repo = await loadRepo(host);
  if (!repo) return Response.json({ error: "Unknown brand." }, { status: 404 });
  try {
    return Response.json(await touchpointsFor(repoDir(host), repo.brand, repo.company, { write: request.headers.get("x-inherit-authorized") === "1" }));
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
