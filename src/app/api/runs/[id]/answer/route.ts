import { answerRun, getRun, runOpenTo } from "@/lib/runs.ts";
import { admitUrls } from "@/lib/sources/admit.ts";
import type { SourceUrl } from "@/lib/sources/rules.ts";

export const runtime = "nodejs";

/** Only the person who started a run (or the admin) answers its questions. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const run = getRun(id);
  if (!run) return Response.json({ error: "No such run." }, { status: 404 });
  if (!runOpenTo(run, request)) return Response.json({ error: "This build belongs to someone else." }, { status: 401 });

  let body: { questionId?: unknown; optionId?: unknown; comment?: unknown; urls?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON." }, { status: 400 });
  }
  if (typeof body.questionId !== "string" || typeof body.optionId !== "string") return Response.json({ error: "Missing choice." }, { status: 400 });
  const comment = typeof body.comment === "string" ? body.comment : undefined;
  // Own sources to use: the pages are checked here, where they can still be refused; the files are the run's own.
  let urls: SourceUrl[] | undefined;
  if (body.questionId === "sources" && body.optionId === "use" && run.pending?.question.id === "sources") {
    const admitted = await admitUrls(body.urls);
    if (!admitted.ok) return Response.json({ error: admitted.error }, { status: 400 });
    if (!admitted.urls.length && !run.files?.some((f) => f.ready)) return Response.json({ error: "Add a file or a page first, or skip." }, { status: 400 });
    urls = admitted.urls;
  }
  const ok = answerRun(id, body.questionId, { optionId: body.optionId, comment, urls });
  return ok ? Response.json({ ok: true }) : Response.json({ error: "Nothing is waiting for this answer." }, { status: 409 });
}
