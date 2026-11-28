import { ACCESS_COOKIE, accessCode, recordMiss, sameText, sha256, tooManyMisses } from "@/lib/access.ts";
import { clientOf } from "@/lib/limits.ts";

export const runtime = "nodejs";

// Trade the access code for a cookie that holds its hash.
export async function POST(request: Request) {
  const code = accessCode();
  if (!code) return new Response(null, { status: 204 });
  let given = "";
  try {
    given = String(((await request.json()) as { code?: unknown }).code ?? "").trim();
  } catch {
    return Response.json({ error: "Send JSON." }, { status: 400 });
  }
  // Wrong codes count per client, so one guesser cannot lock everyone else out.
  const client = clientOf(request.headers);
  if (tooManyMisses(client)) return Response.json({ error: "Too many wrong codes. Please wait a minute." }, { status: 429 });
  if (!given || !sameText(await sha256(given), await sha256(code))) {
    recordMiss(client);
    await new Promise((r) => setTimeout(r, 600));
    return Response.json({ error: "That code is not right." }, { status: 401 });
  }
  const secure = request.headers.get("x-forwarded-proto") === "https" || new URL(request.url).protocol === "https:";
  const cookie = `${ACCESS_COOKIE}=${await sha256(code)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${7 * 24 * 3600}${secure ? "; Secure" : ""}`;
  return new Response(null, { status: 204, headers: { "Set-Cookie": cookie } });
}
