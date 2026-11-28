import { loadRepo } from "@/lib/repo.ts";
import { applyCorrection } from "@/lib/brand/correct.ts";
import { saveBrandChange } from "@/lib/repo-write.ts";

export const runtime = "nodejs";

let busy = false;

// A correction in plain words becomes a rule and a new brand version; every picture follows.
export async function POST(request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  let body: { instruction?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON." }, { status: 400 });
  }
  const instruction = typeof body.instruction === "string" ? body.instruction.trim() : "";
  if (!instruction || instruction.length > 400) return Response.json({ error: "Say what to correct, in one sentence." }, { status: 400 });
  const repo = await loadRepo(host);
  if (!repo) return Response.json({ error: "Unknown brand." }, { status: 404 });
  if (busy) return Response.json({ error: "Another correction is being applied." }, { status: 409 });
  busy = true;
  try {
    const correction = await applyCorrection(repo.brand, instruction);
    const saved = await saveBrandChange(host, correction.brand, { instruction, summary: correction.summary });
    return Response.json({ version: saved.version, summary: correction.summary, rules: saved.rules.filter((r) => r.sinceVersion === saved.version).map((r) => r.text) });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  } finally {
    busy = false;
  }
}
