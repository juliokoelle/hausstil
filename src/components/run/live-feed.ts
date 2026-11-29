// The live run for the build page: server-sent events from the run, answers with the run's own cookie.
// No React here, so how a connect replays the past and goes on live has a test (live-feed.test.ts).
import { postJson } from "../../lib/client-api.ts";
import type { RunEvent } from "../../lib/pipeline.ts";
import type { SourceUrl } from "../../lib/sources/rules.ts";
import type { RunFeed, UploadedFile } from "./model.ts";

export const SEND_FAILED = "Could not send the choice. Check the connection and try again.";
const UPLOAD_FAILED = "Could not upload. Check the connection and try again.";

async function sendAnswer(runId: string, questionId: string, optionId: string, comment?: string, urls?: SourceUrl[], files?: string[]): Promise<string | null> {
  try {
    const res = await postJson(`/api/runs/${runId}/answer`, { questionId, optionId, comment, urls, files });
    if (res.ok) return null;
    return ((await res.json().catch(() => ({}))) as { error?: string }).error ?? "Could not send the choice.";
  } catch {
    // Offline for a moment, or a phone switching networks: the person can simply choose again.
    return SEND_FAILED;
  }
}

/** One file to the run's own sources. The run's cookie goes along; the answer says what the server made of it. */
async function sendFile(runId: string, file: File): Promise<UploadedFile | { error: string }> {
  const form = new FormData();
  form.append("file", file);
  try {
    const res = await fetch(`/api/runs/${runId}/sources`, { method: "POST", body: form });
    const body = (await res.json().catch(() => ({}))) as { file?: UploadedFile; error?: string };
    return res.ok && body.file ? body.file : { error: body.error ?? "Could not add this file." };
  } catch {
    return { error: UPLOAD_FAILED };
  }
}

async function removeFile(runId: string, fileId: string): Promise<string | null> {
  try {
    const res = await fetch(`/api/runs/${runId}/sources?file=${encodeURIComponent(fileId)}`, { method: "DELETE" });
    if (res.ok) return null;
    return ((await res.json().catch(() => ({}))) as { error?: string }).error ?? "Could not remove this file.";
  } catch {
    return "Could not remove this file. Check the connection and try again.";
  }
}

/** The files the run holds so far. Unknown is none: the card then sends only what it shows, so nothing hidden is used. */
async function listFiles(runId: string): Promise<UploadedFile[]> {
  try {
    const res = await fetch(`/api/runs/${runId}/sources`);
    const body = (await res.json().catch(() => ({}))) as { files?: UploadedFile[] };
    return res.ok && Array.isArray(body.files) ? body.files : [];
  } catch {
    return [];
  }
}

/** elapsedMs is how long the run has been going when the page was made; undefined when the server does not know the run. */
export function liveFeed(id: string, elapsedMs: number | undefined): RunFeed {
  // The run's start on this browser's clock, from how long it has been going: the two clocks may differ.
  // Every connect says it again, so a page that comes back from the browser's history is right too.
  let startedAt = Date.now() - (elapsedMs ?? 0);
  return {
    get startedAt() {
      return startedAt;
    },
    now: () => Date.now(),
    connect(h) {
      // The server that made the page does not know this run (gone after a restart): there is nothing to follow.
      if (elapsedMs === undefined) {
        const t = setTimeout(() => h.lost(), 0);
        return () => clearTimeout(t);
      }
      const source = new EventSource(`/api/runs/${id}/events`);
      let past = false;
      let fallback: ReturnType<typeof setTimeout> | undefined;
      const caughtUp = () => {
        clearTimeout(fallback);
        if (!past) return;
        past = false;
        h.replayed();
      };
      // Every connect replays the whole run before it goes on live, so a reconnect (a proxy may cut a long stream) starts clean.
      source.onopen = () => {
        past = true;
        h.reset();
        // The server says when the replay is over; should that word never come, what follows a moment later is live.
        clearTimeout(fallback);
        fallback = setTimeout(caughtUp, 2000);
      };
      source.addEventListener("replayed", (m) => {
        try {
          const since = (JSON.parse((m as MessageEvent<string>).data || "{}") as { elapsedMs?: unknown }).elapsedMs;
          if (typeof since === "number" && since >= 0) startedAt = Date.now() - since;
        } catch {
          // a word without a number still ends the replay
        }
        caughtUp();
      });
      source.onmessage = (m) => {
        const e = JSON.parse(m.data) as RunEvent;
        h.event(e, !past);
        if (e.type === "done" || e.type === "error") {
          caughtUp();
          source.close();
        }
      };
      // The browser reconnects by itself; only a closed source is final (the run is gone, e.g. after a restart).
      source.onerror = () => {
        if (source.readyState !== EventSource.CLOSED) return;
        caughtUp();
        h.lost();
      };
      return () => {
        clearTimeout(fallback);
        source.close();
      };
    },
    answer: (questionId, optionId, comment, urls, files) => sendAnswer(id, questionId, optionId, comment, urls, files),
    upload: (file) => sendFile(id, file),
    remove: (fileId) => removeFile(id, fileId),
    files: () => listFiles(id),
  };
}
