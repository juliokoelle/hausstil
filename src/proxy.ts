import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ACCESS_COOKIE, hasAccess } from "@/lib/access.ts";
import { brandHostOf, gate } from "@/lib/gate.ts";
import type { BrandAccess } from "@/lib/gate.ts";
import { clientOf } from "@/lib/limits.ts";
import { keyMatches, ownerCookie, readOwner } from "@/lib/owners.ts";

const OWNER_COOKIE_AGE = 60 * 60 * 24 * 90;

// Who may see and change what is decided in src/lib/gate.ts; this file only gathers the facts.
export async function proxy(request: NextRequest) {
  const url = request.nextUrl;
  const admin = await hasAccess(request.cookies.get(ACCESS_COOKIE)?.value, request.headers.get("x-inherit-access"), clientOf(request.headers));
  const secure = request.headers.get("x-forwarded-proto") === "https" || url.protocol === "https:";

  const host = brandHostOf(url.pathname);
  const owner = host ? await readOwner(host) : null;
  let brand: BrandAccess = null;
  if (host) {
    // The owner's link carries the key once: it moves into this brand's cookie (scripts cannot read it) and leaves the address bar.
    const key = url.searchParams.get("key");
    if (owner && key && url.pathname.startsWith("/b/")) {
      const clean = url.clone();
      clean.searchParams.delete("key");
      const res = NextResponse.redirect(clean);
      if (keyMatches(owner, key)) {
        res.cookies.set(ownerCookie(owner.host), key, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: OWNER_COOKIE_AGE });
      }
      return res;
    }
    brand = { private: owner !== null, ownerOk: owner !== null && keyMatches(owner, request.cookies.get(ownerCookie(owner.host))?.value) };
  }

  const decision = gate({ path: url.pathname, method: request.method, admin, brand });
  if (decision.kind === "deny") {
    return NextResponse.json({ error: decision.status === 404 ? "Not found." : "Enter the access code first." }, { status: decision.status });
  }
  if (decision.kind === "private-page") return NextResponse.rewrite(new URL("/private", request.url), { status: 404 });

  // Pages and routes read these two headers; anything a client sends under these names is dropped first.
  const headers = new Headers(request.headers);
  headers.delete("x-inherit-authorized");
  headers.delete("x-inherit-admin");
  if (decision.authorized) headers.set("x-inherit-authorized", "1");
  if (admin) headers.set("x-inherit-admin", "1");
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ["/api/:path*", "/b/:path*", "/start", "/run/:path*"] };
