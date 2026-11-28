import { readRepoFile } from "@/lib/repo.ts";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  const rel = new URL(request.url).searchParams.get("path") ?? "";
  if (!rel || rel.length > 200) return new Response("Missing path", { status: 400 });
  // Comments need the owner or the admin. The proxy sets this header for them and drops any copy a client sends.
  const file = await readRepoFile(host, rel, { authorized: request.headers.get("x-inherit-authorized") === "1" });
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.body), {
    headers: {
      "Content-Type": file.type,
      "Cache-Control": "no-store",
      // SVGs from outside are shown as images only; this blocks scripts if one is opened directly.
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
    },
  });
}
