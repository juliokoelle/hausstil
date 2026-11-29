// In-memory registry of pipeline runs. One run at a time: it drives a real browser and paid APIs.
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { runPipeline } from "./pipeline.ts";
import type { Answer, PipelineOptions, Question, RunEvent } from "./pipeline.ts";
import { removeRunSources, sweepRunSources } from "./sources/store.ts";
import type { OwnFile } from "./sources/store.ts";

/**
 * Answer the run's open question, from the web page or from Slack. Returns false if nothing is waiting.
 * Own sources to use are the files of this run that the page showed as ready (`fileIds`), never names or paths the
 * person sent; a file the page did not show is not used, and goes when the run lets go of its files.
 */
export function answerRun(id: string, questionId: string, answer: Answer, fileIds: string[] = []): boolean {
  const run = registry.get(id);
  const pending = run?.pending;
  if (!pending || pending.question.id !== questionId) return false;
  if (!pending.question.options.some((o) => o.id === answer.optionId)) return false;
  clearTimeout(pending.timer);
  run.pending = undefined;
  const files = () => [...new Set(fileIds)].flatMap((fileId) => run.files?.find((f) => f.id === fileId && f.ready) ?? []);
  const sources = pending.question.kind === "sources" && answer.optionId === "use" ? { urls: answer.urls ?? [], files: files() } : {};
  pending.resolve({ optionId: answer.optionId, comment: answer.comment?.slice(0, 500), ...sources });
  return true;
}

type Pending = { question: Question; resolve: (a: Answer | null) => void; timer: ReturnType<typeof setTimeout> };
/** `files` are the person's own sources for this run while it lasts (src/lib/sources/store.ts). */
export type Run = { id: string; url: string; events: RunEvent[]; listeners: Set<(e: RunEvent) => void>; finished: boolean; startedAt: number; pending?: Pending; tokenHash?: string; unattended?: boolean; files?: OwnFile[] };

export const ANSWER_TIMEOUT_MS = 10 * 60_000;
// A visitor's run holds the only build slot, so it waits for them only briefly.
export const VISITOR_ANSWER_TIMEOUT_MS = 2 * 60_000;
// Finding and adding files takes longer than pointing at a card. The question is optional, so a build started from
// Slack, an agent or the admin page does not wait its full ten minutes on it either.
export const SOURCES_TIMEOUT_MS = 5 * 60_000;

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

/** How long a run waits for an answer to this question. */
export const answerWait = (run: Run, question?: Question) =>
  question?.kind === "sources" ? SOURCES_TIMEOUT_MS : run.tokenHash ? VISITOR_ANSWER_TIMEOUT_MS : ANSWER_TIMEOUT_MS;

/** The run asks for the person's own sources right now: only then may files be added or removed. */
export const sourcesOpen = (run: Run) => !run.finished && run.pending?.question.kind === "sources";

/**
 * A question as the run sends it: with the moment inherit decides by itself, so the page can show the
 * time left. In run time, not clock time: the browser's clock may differ from the server's.
 * The pipeline asks right after it sends the question, so the asker's timer starts within the same tick.
 */
export function withDeadline(run: Run, e: RunEvent, now = Date.now()): RunEvent {
  if (e.type !== "question" || run.unattended) return e;
  const waitMs = answerWait(run, e.question);
  return { ...e, closesAt: now - run.startedAt + waitMs, waitMs };
}

/** An answer as the run sends it: with its moment in run time, which a page that replays the past cannot know. */
export function withAnsweredAt(run: Run, e: RunEvent, now = Date.now()): RunEvent {
  return e.type === "answered" ? { ...e, answeredAt: now - run.startedAt } : e;
}

/**
 * How a run asks a person. A visitor gets a short while per question; once they let one pass, nobody is
 * watching, so every later question takes its default at once and the build slot frees soon. The question for
 * their own sources is the exception: it is optional, and letting it pass says nothing about the ones after it.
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
        if (visitor && question.kind !== "sources") run.unattended = true;
        resolve(null);
      }, answerWait(run, question));
      run.pending = { question, resolve, timer };
    });
}

/** The person's own files go: as soon as the build has read them or goes on without them, at the latest when it ends. */
export async function releaseSources(run: Run): Promise<void> {
  run.files = undefined;
  await removeRunSources(run.id).catch((e: unknown) => console.error("own sources not removed:", e instanceof Error ? e.message : e));
}

/** The end of a run, finished or failed: whatever is left of the person's own files goes with it. */
export async function endRun(run: Run): Promise<void> {
  run.finished = true;
  await releaseSources(run);
}

/** `pipeline` is the real one; a test stands in for it to see what a run does when it finishes or fails. */
export function startRun(url: string, opts: PipelineOptions = {}, tokenHash?: string, pipeline: typeof runPipeline = runPipeline): Run {
  const busy = activeRun();
  if (busy) throw new Error("A run is already in progress");
  const run: Run = { id: randomUUID(), url, events: [], listeners: new Set(), finished: false, startedAt: Date.now(), tokenHash };
  registry.set(run.id, run);
  // Files a run stopped mid-way by a restart left behind belong to no one any more.
  sweepRunSources(run.id).catch((e: unknown) => console.error("old own sources not removed:", e instanceof Error ? e.message : e));
  const emit = (event: RunEvent) => {
    const e = withAnsweredAt(run, withDeadline(run, event));
    run.events.push(e);
    for (const l of run.listeners) l(e);
  };
  pipeline(url, emit, { ...opts, ask: askerFor(run), releaseSources: () => releaseSources(run) })
    .catch((err: Error) => emit({ type: "error", message: err.message }))
    .finally(() => endRun(run));
  return run;
}
