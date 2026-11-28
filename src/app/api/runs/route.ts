import { assertPublicUrl } from "@/lib/safe-url.ts";
import { activeRun, startRun } from "@/lib/runs.ts";
import { hostOf } from "@/lib/pipeline.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The run in progress, if any. Reading never starts anything. */
export async function GET() {
  const run = activeRun();
  return Response.json({ active: run ? { id: run.id, url: run.url, startedAt: new Date(run.startedAt).toISOString() } : null });
}

export async function POST(request: Request) {
  let body: { url?: unknown; fast?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON with a url." }, { status: 400 });
  }
  if (typeof body.url !== "string" || body.url.length > 300) return Response.json({ error: "Send a url." }, { status: 400 });
  let url: string;
  try {
    url = await assertPublicUrl(body.url);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
  const busy = activeRun();
  if (busy) return Response.json({ error: "Another brand is being built right now.", id: busy.id }, { status: 409 });
  const fast = body.fast === true;
  const run = startRun(url, fast ? { brandModel: "gemini-4-hydrogen", contextModel: "gemini-4-hydrogen" } : {});
  return Response.json({ id: run.id, host: hostOf(url) }, { status: 202 });
}
