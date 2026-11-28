// One access code guards everything that costs money or changes a brand, when inherit runs on a server.
// Locally, without INHERIT_ACCESS_CODE, everything is open as before; a production server without one opens to nobody.
export const ACCESS_COOKIE = "inherit_access";

export const accessCode = (): string | null => process.env.INHERIT_ACCESS_CODE?.trim() || null;

export async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Equal strings, compared in constant time. */
export function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Wrong codes, counted per client (its address, see clientOf in limits.ts) and across all of them. Past 30 a minute
// from one client, its further guesses are refused until the minute has passed; past 100 from all clients together,
// everyone's are. So one noisy client locks out only itself, and a valid cookie is never counted or refused anyway.
// Callers that give no client share one count.
const misses = new Map<string, number[]>();
const MISS_WINDOW_MS = 60_000;
const MAX_MISSES = 30;
const MAX_MISSES_ALL = 100;

export function tooManyMisses(client = "", now = Date.now()): boolean {
  let all = 0;
  for (const [key, times] of misses) {
    while (times.length && now - times[0] > MISS_WINDOW_MS) times.shift();
    if (times.length) all += times.length;
    else misses.delete(key);
  }
  return all >= MAX_MISSES_ALL || (misses.get(client)?.length ?? 0) >= MAX_MISSES;
}

export function recordMiss(client = "", now = Date.now()): void {
  const times = misses.get(client) ?? [];
  times.push(now);
  misses.set(client, times);
}

/** The cookie holds the code's hash; scripts may send the code itself in x-inherit-access. */
export async function hasAccess(cookieHash: string | undefined, headerCode: string | null, client = ""): Promise<boolean> {
  const code = accessCode();
  if (!code) return process.env.NODE_ENV !== "production";
  const expected = await sha256(code);
  if (cookieHash && sameText(cookieHash, expected)) return true;
  if (!headerCode || tooManyMisses(client)) return false;
  if (sameText(await sha256(headerCode), expected)) return true;
  recordMiss(client);
  return false;
}
