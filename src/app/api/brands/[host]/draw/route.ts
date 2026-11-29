import { existsSync } from "node:fs";
import path from "node:path";
import { loadRepo } from "@/lib/repo.ts";
import { draw } from "@/lib/f13.ts";
import { asksForPrices, buildDrawRequest, cleanWords, clientAddress, doneDrawing, drawSuggestions, paintInBrand, sanitizeSvg, takeDrawing } from "@/lib/draw-request.ts";
import type { DrawLimits, Visitor } from "@/lib/draw-request.ts";
import { mentionsPrice } from "@/lib/visuals/plan.ts";

export const runtime = "nodejs";

// Kept on globalThis so the counts and the drawings in flight survive hot reloads and every request of this server shares
// them. The key changes with their shape: an object of the old shape, kept by a hot reload, would break every drawing.
const store = globalThis as typeof globalThis & { inheritDrawLimits?: DrawLimits };
const limits = (store.inheritDrawLimits ??= { byAddress: new Map(), all: [], drawing: new Map() });
const NO_PRICES = "The studio draws no prices, plans or tiers. Ask for something else.";

export async function GET(_request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  const repo = await loadRepo(host);
  if (!repo) return Response.json({ error: "Unknown brand." }, { status: 404 });
  return Response.json({ suggestions: drawSuggestions(repo.brand, repo.company) });
}

// Visitors draw without the access code, so every drawing is counted before F13 is asked: per hour for all, per address for visitors.
export async function POST(request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  let body: { request?: unknown } | null;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON." }, { status: 400 });
  }
  const words = cleanWords(body?.request); // null is valid JSON too
  if (!words) return Response.json({ error: "Say what to draw, in up to 300 characters." }, { status: 400 });
  if (asksForPrices(words)) return Response.json({ error: NO_PRICES }, { status: 400 });
  const repo = await loadRepo(host);
  if (!repo) return Response.json({ error: "Unknown brand." }, { status: 404 });
  const visitor: Visitor = { address: clientAddress(request.headers), authorized: request.headers.get("x-inherit-authorized") === "1" };
  // A private showroom (data/owners/<host>.json) is not open to visitors, so neither is drawing in it.
  if (!visitor.authorized && existsSync(path.join(process.cwd(), "data", "owners", `${host}.json`))) return Response.json({ error: "Enter the access code first." }, { status: 401 });
  // The last gate: the facts and the design system join the words after these were checked, and F13 gets no price from them either.
  const drawRequest = buildDrawRequest(words, repo.brand, repo.company);
  if (mentionsPrice(drawRequest)) return Response.json({ error: NO_PRICES }, { status: 400 });
  // A visitor who has left gets no drawing: F13 would draw it for nobody, and it would count against the address.
  if (request.signal.aborted) return new Response(null, { status: 499 });
  const refusal = takeDrawing(limits, visitor);
  if (refusal) return Response.json({ error: refusal.message }, { status: 429, headers: refusal.retryAfterS ? { "Retry-After": String(refusal.retryAfterS) } : {} });
  try {
    const drawing = await draw(drawRequest);
    const raw = sanitizeSvg(drawing.svg);
    return Response.json({ svg: sanitizeSvg(paintInBrand(raw, repo.brand)), raw, ms: drawing.ms });
  } catch (e) {
    return Response.json({ error: `F13 could not draw this: ${(e as Error).message}` }, { status: 502 });
  } finally {
    doneDrawing(limits, visitor);
  }
}
