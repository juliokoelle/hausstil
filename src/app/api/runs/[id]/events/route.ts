import { getRun } from "@/lib/runs.ts";
import type { RunEvent } from "@/lib/pipeline.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Server-sent events: replays what happened so far, then streams the rest.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const run = getRun(id);
  if (!run) return new Response("Unknown run", { status: 404 });

  const encoder = new TextEncoder();
  let cleanup = () => {};
  const stream = new ReadableStream({
    start(controller) {
      const send = (e: RunEvent) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(e)}\n\n`));
      for (const e of run.events) send(e);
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
