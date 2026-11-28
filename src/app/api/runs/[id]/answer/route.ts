import { answerRun, getRun, runCookie, runTokenOk } from "@/lib/runs.ts";

export const runtime = "nodejs";

/** Only the person who started a run (or the admin) answers its questions. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const run = getRun(id);
  if (!run) return Response.json({ error: "No such run." }, { status: 404 });
  const admin = request.headers.get("x-inherit-admin") === "1";
  const token = request.headers.get("cookie")?.split(/;\s*/).find((c) => c.startsWith(`${runCookie(id)}=`))?.slice(runCookie(id).length + 1);
  if (!admin && !runTokenOk(run, token)) return Response.json({ error: "This build belongs to someone else." }, { status: 401 });

  let body: { questionId?: unknown; optionId?: unknown; comment?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON." }, { status: 400 });
  }
  if (typeof body.questionId !== "string" || typeof body.optionId !== "string") return Response.json({ error: "Missing choice." }, { status: 400 });
  const comment = typeof body.comment === "string" ? body.comment : undefined;
  const ok = answerRun(id, body.questionId, { optionId: body.optionId, comment });
  return ok ? Response.json({ ok: true }) : Response.json({ error: "Nothing is waiting for this answer." }, { status: 409 });
}
