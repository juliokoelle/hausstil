import { loadRepo } from "@/lib/repo.ts";
import { applyCorrection } from "@/lib/brand/correct.ts";
import { saveBrandChange } from "@/lib/repo-write.ts";
import { BRAND_BUSY, lockBrand } from "@/lib/brand-lock.ts";
import { charge } from "@/lib/spend.ts";

export const runtime = "nodejs";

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
  // The brand is read only once no other change to it can run, so this correction builds on the latest one.
  const release = lockBrand(host);
  if (!release) return Response.json({ error: BRAND_BUSY }, { status: 409 });
  try {
    const repo = await loadRepo(host);
    if (!repo) return Response.json({ error: "Unknown brand." }, { status: 404 });
    const over = charge(request, host, "correction");
    if (over) return over;
    const correction = await applyCorrection(repo.brand, instruction);
    const saved = await saveBrandChange(host, correction.brand, { instruction, summary: correction.summary });
    return Response.json({ version: saved.version, summary: correction.summary, rules: saved.rules.filter((r) => r.sinceVersion === saved.version).map((r) => r.text) });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  } finally {
    release();
  }
}
