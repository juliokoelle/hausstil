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
export type Run = { id: string; url: string; events: RunEvent[]; listeners: Set<(e: RunEvent) => void>; finished: boolean; startedAt: number; pending?: Pending; tokenHash?: string; unattended?: boolean };

export const ANSWER_TIMEOUT_MS = 10 * 60_000;
// A visitor's run holds the only build slot, so it waits for them only briefly.
export const VISITOR_ANSWER_TIMEOUT_MS = 2 * 60_000;

const registry = ((globalThis as unknown as { __hausstilRuns?: Map<string, Run> }).__hausstilRuns ??= new Map<string, Run>());

export function activeRun(): Run | undefined {
  return [...registry.values()].find((r) => !r.finished);
}

export function getRun(id: string): Run | undefined {
  return registry.get(id);
}

/** The cookie that lets the person who started a run follow it and answer its questions. */
export const runCookie = (id: string) => `inherit_run_${id.replace(/[^0-9a-f]/g, "")}`;

/** Does this token belong to the run? Runs started by the admin have no token. */
export function runTokenOk(run: Run, token: string | null | undefined): boolean {
  if (!run.tokenHash || !token) return false;
  const hash = createHash("sha256").update(token).digest();
  return timingSafeEqual(hash, Buffer.from(run.tokenHash, "hex"));
}

/** A cookie's value as the request sent it. */
export function cookieOf(request: Request, name: string): string | undefined {
  return request.headers.get("cookie")?.split(/;\s*/).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);
}

/** Only the person who started a run, or the admin, may follow it and answer its questions. */
export function runOpenTo(run: Run, request: Request): boolean {
  return request.headers.get("x-inherit-admin") === "1" || runTokenOk(run, cookieOf(request, runCookie(run.id)));
}

/** How long a run waits for each answer. */
export const answerWait = (run: Run) => (run.tokenHash ? VISITOR_ANSWER_TIMEOUT_MS : ANSWER_TIMEOUT_MS);

/**
 * A question as the run sends it: with the moment inherit decides by itself, so the page can show the
 * time left. In run time, not clock time: the browser's clock may differ from the server's.
 * The pipeline asks right after it sends the question, so the asker's timer starts within the same tick.
 */
export function withDeadline(run: Run, e: RunEvent, now = Date.now()): RunEvent {
  if (e.type !== "question" || run.unattended) return e;
  const waitMs = answerWait(run);
  return { ...e, closesAt: now - run.startedAt + waitMs, waitMs };
}

/**
 * How a run asks a person. A visitor gets a short while per question; once they let one pass, nobody is
 * watching, so every later question takes its default at once and the build slot frees soon.
 */
export function askerFor(run: Run): (question: Question) => Promise<Answer | null> {
  const visitor = Boolean(run.tokenHash);
  return (question) =>
    new Promise<Answer | null>((resolve) => {
      if (run.unattended) {
        resolve(null);
        return;
      }
      const timer = setTimeout(() => {
        run.pending = undefined;
        if (visitor) run.unattended = true;
        resolve(null);
      }, answerWait(run));
      run.pending = { question, resolve, timer };
    });
}

export function startRun(url: string, opts: PipelineOptions = {}, tokenHash?: string): Run {
  const busy = activeRun();
  if (busy) throw new Error("A run is already in progress");
  const run: Run = { id: randomUUID(), url, events: [], listeners: new Set(), finished: false, startedAt: Date.now(), tokenHash };
  registry.set(run.id, run);
  const emit = (event: RunEvent) => {
    const e = withDeadline(run, event);
    run.events.push(e);
    for (const l of run.listeners) l(e);
  };
  runPipeline(url, emit, { ...opts, ask: askerFor(run) })
    .catch((err: Error) => emit({ type: "error", message: err.message }))
    .finally(() => {
      run.finished = true;
    });
  return run;
}
