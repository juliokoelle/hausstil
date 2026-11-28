import { answerRun } from "@/lib/runs.ts";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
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
