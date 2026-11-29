// The preview's stand-in for a live run: plays a fixture script on the run's clock, `speed` times faster.
// Questions wait for an answer like a visitor's run does: a while each, and once one passes without an
// answer nobody is watching, so every later one takes its default at once. Answering only moves the replay on.
import type { Answer, Question, RunEvent, Stage } from "../../lib/pipeline.ts";
import type { Beat, ReplayScript } from "../../lib/run-fixture.ts";
import type { RunFeed } from "./model.ts";

export type ReplayOptions = {
  speed: number;
  /** End the replay with an error once this step has started, or with a lost connection. */
  fail?: Stage | "lost";
  /** Run time a question waits before inherit decides by itself; a visitor's run waits two minutes. */
  waitMs?: number;
};

export const FAIL_MESSAGE = "The model did not answer in time. Nothing was saved, and a brand from before stays as it was.";
/** As long as a visitor's run waits for an answer (src/lib/runs.ts). */
export const VISITOR_WAIT_MS = 2 * 60_000;

export function replayFeed(script: ReplayScript, opts: ReplayOptions): RunFeed {
  const speed = Math.min(100, Math.max(0.1, opts.speed));
  const waitMs = opts.waitMs ?? VISITOR_WAIT_MS;
  const startedAt = Date.now();
  const now = () => startedAt + (Date.now() - startedAt) * speed;
  let pending: { question: Question; resolve: (a: Answer | null) => void } | null = null;

  return {
    startedAt,
    now,
    connect(h) {
      let stopped = false;
      let unattended = false;
      const timers = new Set<ReturnType<typeof setTimeout>>();
      const later = (runMs: number, fn: () => void) => {
        const t = setTimeout(() => {
          timers.delete(t);
          fn();
        }, runMs / speed);
        timers.add(t);
      };
      const sleep = (runMs: number) => new Promise<void>((resolve) => later(runMs, resolve));
      const starts = new Map<Stage, number>();
      const answers = new Map<string, Answer | null>();
      const asked = new Map<string, Question>();
      const forks: Promise<void>[] = [];
      const emit = (e: RunEvent) => {
        if (!stopped) h.event(e, true);
      };
      const stop = () => {
        stopped = true;
        for (const t of timers) clearTimeout(t);
        timers.clear();
        pending?.resolve(null);
        pending = null;
      };

      const ask = (question: Question) =>
        new Promise<Answer | null>((resolve) => {
          if (unattended) {
            resolve(null);
            return;
          }
          pending = { question, resolve };
          later(waitMs, () => {
            if (pending?.question.id !== question.id) return;
            pending = null;
            unattended = true;
            resolve(null);
          });
        });

      const play = async (beats: Beat[]): Promise<void> => {
        for (const beat of beats) {
          await sleep(beat.wait);
          if (stopped) return;
          switch (beat.kind) {
            case "event": {
              const e = beat.event;
              if (e.type === "stage" && e.status === "start") {
                starts.set(e.stage, now());
                if (opts.fail === e.stage) {
                  later(4_000, () => {
                    emit({ type: "error", message: FAIL_MESSAGE });
                    stop();
                  });
                }
                if (opts.fail === "lost" && e.stage === "brand") {
                  later(4_000, () => {
                    stop();
                    h.lost();
                  });
                }
              }
              if (e.type === "stage" && e.status === "done") emit({ ...e, ms: Math.round(now() - (starts.get(e.stage) ?? now())) });
              else if (e.type === "done") emit({ ...e, ms: Math.round(now() - startedAt) });
              else emit(e);
              break;
            }
            case "ask": {
              const q = beat.question;
              asked.set(q.id, q);
              // As the run sends it: with the moment inherit decides, unless nobody is watching any more.
              emit(unattended ? { type: "question", question: q } : { type: "question", question: q, closesAt: Math.round(now() - startedAt) + waitMs, waitMs });
              const answer = await ask(q);
              if (stopped) return;
              answers.set(q.id, answer);
              // As in the pipeline: an unanswered taste pair is skipped, an unanswered mascot is the first one drawn.
              const optionId = q.kind === "taste" ? (answer?.optionId ?? "") : (q.options.find((o) => o.id === answer?.optionId && o.file) ?? q.options.find((o) => o.file) ?? q.options[0]).id;
              emit({ type: "answered", questionId: q.id, optionId, comment: answer?.comment, auto: !answer });
              break;
            }
            case "mascot": {
              const q = asked.get("mascot");
              const answer = answers.get("mascot");
              const chosen = q?.options.find((o) => o.id === answer?.optionId && o.file) ?? q?.options.find((o) => o.file);
              // A note means one more drawing of the same character.
              if (answer?.comment) await sleep(20_000);
              if (stopped || !chosen) break;
              emit({ type: "visual", id: "mascot", title: chosen.name, kind: "mascot", file: chosen.file, checkScore: null });
              break;
            }
            case "fork":
              forks.push(play(beat.beats));
              break;
            case "join":
              await Promise.all(forks.splice(0));
              break;
          }
        }
      };

      // A replay starts with nothing behind it: no past to show, everything that follows is live.
      h.reset();
      h.replayed();
      void play(script.beats);
      return stop;
    },
    async answer(questionId, optionId, comment) {
      // About one network round trip, so the page shows that the answer is on its way.
      await new Promise((r) => setTimeout(r, 160));
      const p = pending;
      if (!p || p.question.id !== questionId || !p.question.options.some((o) => o.id === optionId)) return "Nothing is waiting for this answer.";
      pending = null;
      p.resolve({ optionId, comment: comment?.slice(0, 500) });
      return null;
    },
  };
}
