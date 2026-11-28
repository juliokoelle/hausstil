// In-memory registry of pipeline runs. One run at a time: it drives a real browser and paid APIs.
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { runPipeline } from "./pipeline.ts";
import type { Answer, PipelineOptions, Question, RunEvent } from "./pipeline.ts";

/** Answer the run's open question, from the web page or from Slack. Returns false if nothing is waiting. */
export function answerRun(id: string, questionId: string, answer: Answer): boolean {
  const run = registry.get(id);
  const pending = run?.pending;
  if (!pending || pending.question.id !== questionId) return false;
  if (!pending.question.options.some((o) => o.id === answer.optionId)) return false;
  clearTimeout(pending.timer);
  run.pending = undefined;
  pending.resolve({ optionId: answer.optionId, comment: answer.comment?.slice(0, 500) });
  return true;
}

type Pending = { question: Question; resolve: (a: Answer | null) => void; timer: ReturnType<typeof setTimeout> };
type Run = { id: string; url: string; events: RunEvent[]; listeners: Set<(e: RunEvent) => void>; finished: boolean; startedAt: number; pending?: Pending; tokenHash?: string };

const ANSWER_TIMEOUT_MS = 10 * 60_000;

const registry = ((globalThis as unknown as { __hausstilRuns?: Map<string, Run> }).__hausstilRuns ??= new Map<string, Run>());

export function activeRun(): Run | undefined {
  return [...registry.values()].find((r) => !r.finished);
}

export function getRun(id: string): Run | undefined {
  return registry.get(id);
}

/** The cookie that lets the person who started a run answer its questions. */
export const runCookie = (id: string) => `inherit_run_${id.replace(/[^0-9a-f]/g, "")}`;

/** Does this token belong to the run? Runs started by the admin have no token. */
export function runTokenOk(run: Run, token: string | null | undefined): boolean {
  if (!run.tokenHash || !token) return false;
  const hash = createHash("sha256").update(token).digest();
  return timingSafeEqual(hash, Buffer.from(run.tokenHash, "hex"));
}

export function startRun(url: string, opts: PipelineOptions = {}, tokenHash?: string): Run {
  const busy = activeRun();
  if (busy) throw new Error("A run is already in progress");
  const run: Run = { id: randomUUID(), url, events: [], listeners: new Set(), finished: false, startedAt: Date.now(), tokenHash };
  registry.set(run.id, run);
  const emit = (e: RunEvent) => {
    run.events.push(e);
    for (const l of run.listeners) l(e);
  };
  const ask = (question: Question) =>
    new Promise<Answer | null>((resolve) => {
      const timer = setTimeout(() => {
        run.pending = undefined;
        resolve(null);
      }, ANSWER_TIMEOUT_MS);
      run.pending = { question, resolve, timer };
    });
  runPipeline(url, emit, { ...opts, ask })
    .catch((err: Error) => emit({ type: "error", message: err.message }))
    .finally(() => {
      run.finished = true;
    });
  return run;
}
