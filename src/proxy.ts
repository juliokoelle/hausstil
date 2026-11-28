import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ACCESS_COOKIE, hasAccess } from "@/lib/access.ts";

// Reading is open; anything that costs money or changes a brand needs the access code.
export async function proxy(request: NextRequest) {
  const ok = await hasAccess(request.cookies.get(ACCESS_COOKIE)?.value, request.headers.get("x-inherit-access"));
  const headers = new Headers(request.headers);
  headers.delete("x-inherit-authorized");
  if (ok) headers.set("x-inherit-authorized", "1");
  const { pathname } = request.nextUrl;
  const writes = request.method !== "GET" && request.method !== "HEAD" && pathname !== "/api/access";
  if (writes && !ok) return NextResponse.json({ error: "Enter the access code first." }, { status: 401 });
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ["/api/:path*"] };
