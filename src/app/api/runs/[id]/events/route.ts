import { getRun, runOpenTo } from "@/lib/runs.ts";
import type { RunEvent } from "@/lib/pipeline.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Server-sent events: replays what happened so far, then streams the rest.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const run = getRun(id);
  if (!run) return new Response("Unknown run", { status: 404 });
  // A run shows a private brand while it is made, so only whoever may answer it may follow it.
  if (!runOpenTo(run, request)) return new Response("This build belongs to someone else.", { status: 401 });

  const encoder = new TextEncoder();
  let cleanup = () => {};
  const stream = new ReadableStream({
    start(controller) {
      const send = (e: RunEvent) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(e)}\n\n`));
      for (const e of run.events) send(e);
      // The past is replayed: the page shows it at once, and what follows is live. How long the run has been
      // going comes along, so the page's clock is right after every reconnect, whatever the browser's own clock says.
      controller.enqueue(encoder.encode(`event: replayed\ndata: ${JSON.stringify({ elapsedMs: Date.now() - run.startedAt })}\n\n`));
      if (run.finished) {
        controller.close();
        return;
      }
      const listener = (e: RunEvent) => {
        send(e);
        if (e.type === "done" || e.type === "error") {
          cleanup();
          controller.close();
        }
      };
      const heartbeat = setInterval(() => controller.enqueue(encoder.encode(": keep-alive\n\n")), 15_000);
      run.listeners.add(listener);
      cleanup = () => {
        clearInterval(heartbeat);
        run.listeners.delete(listener);
      };
      request.signal.addEventListener("abort", () => cleanup());
    },
    cancel() {
      cleanup();
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive" },
  });
}
