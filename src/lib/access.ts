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

/** The cookie holds the code's hash; scripts may send the code itself in x-inherit-access. */
export async function hasAccess(cookieHash: string | undefined, headerCode: string | null): Promise<boolean> {
  const code = accessCode();
  if (!code) return true;
  const expected = await sha256(code);
  if (cookieHash && sameText(cookieHash, expected)) return true;
  return headerCode ? sameText(await sha256(headerCode), expected) : false;
}
