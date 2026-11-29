import { admitFile, cleanName } from "@/lib/sources/admit.ts";
import { MAX_FILES, MAX_FILE_BYTES, REFUSED } from "@/lib/sources/rules.ts";
import { FILE_ID, newRunFile, removeRunFile, writeRunFile } from "@/lib/sources/store.ts";
import type { OwnFile } from "@/lib/sources/store.ts";
import { getRun, runOpenTo, sourcesOpen } from "@/lib/runs.ts";
import type { Run } from "@/lib/runs.ts";

export const runtime = "nodejs";

// One file and the form around it. Well under the 10 MB that Next's proxy buffers of a request body
// (experimental.proxyClientMaxBodySize in Next 16): what is longer there arrives cut off, not refused.
const MAX_BODY = MAX_FILE_BYTES + 64 * 1024;

const refuse = (status: number, error: string) => Response.json({ error }, { status });
/** A file as the page sees it: never its path. */
const fileOf = (f: OwnFile) => ({ id: f.id, name: f.name, size: f.size, kind: f.kind });

/** The run, if this request may see or change its own sources right now; otherwise the answer to send. */
async function openRun(request: Request, params: Promise<{ id: string }>): Promise<Run | Response> {
  const run = getRun((await params).id);
  if (!run) return refuse(404, "No such run.");
  if (!runOpenTo(run, request)) return refuse(401, "This build belongs to someone else.");
  if (!sourcesOpen(run)) return refuse(409, "Files can be added only while the build asks for them.");
  return run;
}

/** The body, or null once it is longer than max: nothing past that is read into memory. */
async function readBody(request: Request, max: number): Promise<Buffer<ArrayBuffer> | null> {
  if (Number(request.headers.get("content-length") ?? 0) > max) return null;
  const reader = request.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const next = await reader?.read();
    if (!next || next.done) return Buffer.concat(chunks);
    size += next.value.byteLength;
    if (size > max) {
      await reader?.cancel();
      return null;
    }
    chunks.push(next.value);
  }
}

/** Add one file to the run's own sources: multipart, one file per request, its type told by its bytes. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const run = await openRun(request, params);
  if (run instanceof Response) return run;
  const body = await readBody(request, MAX_BODY);
  if (!body) return refuse(413, REFUSED.size);
  let files: File[];
  try {
    const form = await new Response(body, { headers: { "content-type": request.headers.get("content-type") ?? "" } }).formData();
    files = [...form.values()].filter((v): v is File => typeof v !== "string");
  } catch {
    return refuse(400, "Send one file as form data.");
  }
  if (files.length !== 1) return refuse(400, "Send one file at a time.");
  const [sent] = files;
  const bytes = Buffer.from(await sent.arrayBuffer());
  const admitted = admitFile(bytes, cleanName(sent.name));
  if (!admitted.ok) return refuse(admitted.status, admitted.error);

  // From the check to the push nothing waits, so uploads sent at the same time cannot pass on the same count.
  if (!sourcesOpen(run)) return refuse(409, "Files can be added only while the build asks for them.");
  const list = (run.files ??= []);
  if (list.length >= MAX_FILES) return refuse(409, REFUSED.count);
  const file = newRunFile(run.id, cleanName(sent.name, admitted.file.ext), bytes.length, admitted.file);
  list.push(file);
  const drop = () => {
    run.files = run.files?.filter((f) => f !== file);
  };
  const late = () => refuse(409, "The build went on before this file arrived, so it was not used.");
  try {
    await writeRunFile(file, bytes);
  } catch (e) {
    drop();
    // The question closed meanwhile and the run let go of its folder: that is why, not the disk.
    if (!sourcesOpen(run)) return late();
    console.error("own source not stored:", e instanceof Error ? e.message : e);
    return refuse(500, "The file could not be stored. Please try again.");
  }
  // The question may have closed while the file was written. Then it is not used, so it is not kept either.
  if (!sourcesOpen(run)) {
    drop();
    await removeRunFile(file);
    return late();
  }
  file.ready = true;
  return Response.json({ file: fileOf(file) }, { status: 201 });
}

/** The files this build holds for the person so far, for a page that comes back (a reload, a second tab). */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const run = await openRun(request, params);
  if (run instanceof Response) return run;
  return Response.json({ files: (run.files ?? []).filter((f) => f.ready).map(fileOf) });
}

/** Take one file back out: ?file=<id>. */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const run = await openRun(request, params);
  if (run instanceof Response) return run;
  const id = new URL(request.url).searchParams.get("file") ?? "";
  if (!FILE_ID.test(id)) return refuse(400, "Say which file.");
  const file = run.files?.find((f) => f.id === id && f.ready);
  if (!file) return refuse(404, "No such file.");
  run.files = run.files?.filter((f) => f !== file);
  await removeRunFile(file);
  return Response.json({ ok: true });
}
