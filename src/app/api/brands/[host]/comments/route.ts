import { loadRepo } from "@/lib/repo.ts";
import { repoDir } from "@/lib/pipeline.ts";
import { applyCorrection } from "@/lib/brand/correct.ts";
import { saveBrandChange } from "@/lib/repo-write.ts";
import { addComment, correctionFor, parseComment, readComments, updateComment } from "@/lib/comments.ts";
import { BRAND_BUSY, lockBrand } from "@/lib/brand-lock.ts";
import { charge } from "@/lib/spend.ts";

export const runtime = "nodejs";

const ID = /^[0-9a-f-]{36}$/;

type CommentRequest = { action?: unknown; id?: unknown; section?: unknown; text?: unknown };

const authorized = (request: Request) => request.headers.get("x-inherit-authorized") === "1";

// The owner's notes on the showroom. Only the owner (or the admin) sees them.
export async function GET(request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  if (!authorized(request)) return Response.json({ comments: [] });
  if (!(await loadRepo(host))) return Response.json({ error: "Unknown brand." }, { status: 404 });
  return Response.json({ comments: await readComments(repoDir(host)) });
}

// add: keep a note on one part of the page. apply: turn it into a correction, a new brand version. resolve: close it.
export async function POST(request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  if (!authorized(request)) return Response.json({ error: "Only the owner can comment." }, { status: 401 });
  let body: CommentRequest;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON." }, { status: 400 });
  }
  // Applying saves a new brand version, so it holds the brand's lock from before the brand and the comment are read.
  const release = body.action === "apply" ? lockBrand(host) : () => {};
  if (!release) return Response.json({ error: BRAND_BUSY }, { status: 409 });
  try {
    return await act(request, host, body);
  } finally {
    release();
  }
}

async function act(request: Request, host: string, body: CommentRequest): Promise<Response> {
  const repo = await loadRepo(host);
  if (!repo) return Response.json({ error: "Unknown brand." }, { status: 404 });
  const dir = repoDir(host);

  if (body.action === "add") {
    const input = parseComment(body);
    if ("error" in input) return Response.json({ error: input.error }, { status: 400 });
    try {
      return Response.json({ comment: await addComment(dir, input) }, { status: 201 });
    } catch (e) {
      return Response.json({ error: (e as Error).message }, { status: 409 });
    }
  }

  if (typeof body.id !== "string" || !ID.test(body.id)) return Response.json({ error: "Unknown comment." }, { status: 400 });
  const comment = (await readComments(dir)).find((c) => c.id === body.id);
  if (!comment) return Response.json({ error: "Unknown comment." }, { status: 404 });

  if (body.action === "resolve") return Response.json({ comment: await updateComment(dir, comment.id, { status: "resolved" }) });

  if (body.action === "apply") {
    if (comment.status !== "open") return Response.json({ error: "This comment is already done." }, { status: 409 });
    const over = charge(request, host, "apply");
    if (over) return over;
    try {
      const instruction = correctionFor(comment);
      const correction = await applyCorrection(repo.brand, instruction);
      const saved = await saveBrandChange(host, correction.brand, { instruction, summary: correction.summary });
      const updated = await updateComment(dir, comment.id, { status: "applied", version: saved.version });
      return Response.json({ comment: updated, version: saved.version, summary: correction.summary });
    } catch (e) {
      return Response.json({ error: (e as Error).message }, { status: 500 });
    }
  }
  return Response.json({ error: "Unknown action." }, { status: 400 });
}
