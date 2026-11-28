// One access code guards everything that costs money or changes a brand, when inherit runs on a server.
// Locally, without INHERIT_ACCESS_CODE, everything is open as before.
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

// Wrong codes, counted across all clients. Past 30 a minute every further guess is refused until the minute
// has passed. A valid cookie is never counted or refused, so people who have access are not locked out.
const misses: number[] = [];
const MISS_WINDOW_MS = 60_000;
const MAX_MISSES = 30;

export function tooManyMisses(now = Date.now()): boolean {
  while (misses.length && now - misses[0] > MISS_WINDOW_MS) misses.shift();
  return misses.length >= MAX_MISSES;
}

export function recordMiss(now = Date.now()): void {
  misses.push(now);
}

/** The cookie holds the code's hash; scripts may send the code itself in x-inherit-access. */
export async function hasAccess(cookieHash: string | undefined, headerCode: string | null): Promise<boolean> {
  const code = accessCode();
  if (!code) return true;
  const expected = await sha256(code);
  if (cookieHash && sameText(cookieHash, expected)) return true;
  if (!headerCode || tooManyMisses()) return false;
  if (sameText(await sha256(headerCode), expected)) return true;
  recordMiss();
  return false;
}
