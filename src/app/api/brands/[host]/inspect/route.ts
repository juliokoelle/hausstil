import { loadRepo } from "@/lib/repo.ts";
import { inspect } from "@/lib/check/fix.ts";
import { charge } from "@/lib/spend.ts";

export const runtime = "nodejs";

const MAX = 20_000;
let inFlight = 0;

// Check a draft against the brand and, if asked, rewrite it on-brand and check it again.
export async function POST(request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  let body: { draft?: unknown; fix?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON." }, { status: 400 });
  }
  const draft = typeof body.draft === "string" ? body.draft.trim() : "";
  if (!draft || draft.length > MAX) return Response.json({ error: `Paste a draft of up to ${MAX} characters.` }, { status: 400 });
  const repo = await loadRepo(host);
  if (!repo) return Response.json({ error: "Unknown brand." }, { status: 404 });
  if (inFlight >= 2) return Response.json({ error: "Two inspections are running. Try again in a moment." }, { status: 429 });
  const over = charge(request, host, "inspect");
  if (over) return over;
  inFlight++;
  try {
    const isMarkup = /<[a-z][\s\S]*>/i.test(draft);
    const result = await inspect(repo.brand, isMarkup ? { markup: draft } : { text: draft }, { fix: body.fix !== false });
    return Response.json(result);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  } finally {
    inFlight--;
  }
}
