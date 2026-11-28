import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";
import { assertPublicUrl } from "@/lib/safe-url.ts";
import { activeRun, cookieOf, runCookie, startRun } from "@/lib/runs.ts";
import { hostOf, repoDir } from "@/lib/pipeline.ts";
import { validHost } from "@/lib/paths.ts";
import { createOwner, keyMatches, ownerCookie, parsePerson, readOwner, removeOwner, sha256 } from "@/lib/owners.ts";
import { checkLimit, clientOf, loadLimits, recordRun, saveLimits } from "@/lib/limits.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Whether a build is running. Only the admin sees which one: a run's id opens its page. */
export async function GET(request: Request) {
  const run = activeRun();
  if (request.headers.get("x-inherit-admin") === "1") {
    return Response.json({ active: run ? { id: run.id, url: run.url, startedAt: new Date(run.startedAt).toISOString() } : null });
  }
  return Response.json({ busy: Boolean(run) });
}

let starting = false;

/**
 * Start a build. The admin starts public demo brands. Anyone else gives their name and email,
 * gets a private showroom for a company that has none yet, and a link with the key to it.
 */
export async function POST(request: Request) {
  const admin = request.headers.get("x-inherit-admin") === "1";
  let body: { url?: unknown; fast?: unknown; firstName?: unknown; lastName?: unknown; email?: unknown };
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
  const host = hostOf(url);
  if (!validHost(host)) return Response.json({ error: "That does not look like a company website." }, { status: 400 });

  if (activeRun() || starting) return Response.json({ error: "Another brand is being built right now. Please try again in a few minutes.", busy: true }, { status: 409 });
  // Taken in the same step as the check: no second request gets past it while this one waits on files.
  starting = true;
  try {
    if (admin) {
      const fast = body.fast === true;
      const run = startRun(url, fast ? { brandModel: "gemini-4-hydrogen", contextModel: "gemini-4-hydrogen" } : {});
      return Response.json({ id: run.id, host, run: `/run/${run.id}` }, { status: 202 });
    }

    const person = parsePerson(body);
    if ("error" in person) return Response.json({ error: person.error }, { status: 400 });

    // Public builds never touch a finished brand; a private one is not even named. A private brand without its
    // brand.json is a build that failed or was cut short: only its owner, by the key in their cookie, starts it again.
    const owner = await readOwner(host);
    const sent = cookieOf(request, ownerCookie(host));
    const ownKey = owner && sent && keyMatches(owner, sent) ? sent : null;
    if (existsSync(path.join(repoDir(host), "brand.json")) || (owner && !ownKey)) {
      return Response.json({ error: "This company already has a showroom.", exists: true, showroom: owner && !ownKey ? undefined : `/b/${host}` }, { status: 409 });
    }

    const now = Date.now();
    const who = { email: person.email, client: clientOf(request.headers) };
    const limits = await loadLimits();
    const allowed = checkLimit(limits, who, now);
    if (!allowed.ok) return Response.json({ error: allowed.error }, { status: 429 });

    // The owner exists before the first file does, so the brand is never public, not even for a moment.
    // An owner who starts their unfinished brand again keeps their key and their record.
    const key = ownKey ?? (await createOwner(host, person)).key;
    const token = randomBytes(24).toString("base64url");
    let run: ReturnType<typeof startRun>;
    try {
      run = startRun(url, {}, sha256(token));
    } catch (e) {
      if (!ownKey) await removeOwner(host);
      throw e;
    }
    await saveLimits(recordRun(limits, who, now));

    const secure = request.headers.get("x-forwarded-proto") === "https" || new URL(request.url).protocol === "https:";
    const cookie = (name: string, value: string, maxAge: number) => `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
    const res = Response.json({ id: run.id, host, run: `/run/${run.id}`, showroom: `/b/${host}?key=${key}` }, { status: 202 });
    res.headers.append("Set-Cookie", cookie(runCookie(run.id), token, 60 * 60 * 24));
    res.headers.append("Set-Cookie", cookie(ownerCookie(host), key, 60 * 60 * 24 * 90));
    return res;
  } finally {
    starting = false;
  }
}
