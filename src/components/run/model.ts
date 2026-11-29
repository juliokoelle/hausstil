// The build page's model: the steps, what the stream of events adds up to, and an honest estimate of the
// time left. Pure (no React, no browser), so the reducer and the estimate have tests (model.test.ts).
import type { Question, RunEvent, Stage } from "../../lib/pipeline.ts";
import type { SourceUrl } from "../../lib/sources/rules.ts";

export type Answered = Extract<RunEvent, { type: "answered" }>;
type Visual = Extract<RunEvent, { type: "visual" }>;

/** `asks`: the step waits for the person; `optional`: and nothing is decided for them when they let it pass. */
export type StageInfo = { id: Stage; label: string; doing: string; done: string; detail: string; skipped: string; asks?: boolean; optional?: boolean };

/** label is the step's name (as in Slack), doing while it runs, done once it finished, skipped when the build ended without it. */
export const STAGES: StageInfo[] = [
  { id: "look", label: "Look at the site", doing: "Looking at the site", done: "Looked at the site", skipped: "Did not look at the site", detail: "A browser opens the page and measures it" },
  { id: "read", label: "Read inside and outside", doing: "Reading inside and outside", done: "Read inside and outside", skipped: "Did not read the sources", detail: "Own pages, press, competitors, reviews" },
  { id: "brand", label: "Understand the brand", doing: "Understanding the brand", done: "Understood the brand", skipped: "Did not finish the brand", detail: "Colors, type, motion, voice, rules, audit" },
  { id: "company", label: "Understand the company", doing: "Understanding the company", done: "Understood the company", skipped: "Did not finish the company", detail: "Products, pricing, customers, positioning" },
  { id: "sources", label: "Your own sources", doing: "Reading your own sources", done: "Read your own sources", skipped: "Skipped your own sources", detail: "Files and reference sites, if you have them", asks: true, optional: true },
  { id: "taste", label: "Calibrate the taste", doing: "Calibrating the taste", done: "Calibrated the taste", skipped: "Skipped the taste", detail: "Four A/B choices in your brand", asks: true },
  { id: "plan", label: "Plan the pictures", doing: "Planning the pictures", done: "Planned the pictures", skipped: "Skipped the plan", detail: "Three mascot ideas and pictures of the company" },
  { id: "choose", label: "Choose the mascot", doing: "Drawing three characters", done: "Chose the mascot", skipped: "Skipped the mascot", detail: "You pick one of three, with a note if you like", asks: true },
  { id: "draw", label: "Draw in the brand", doing: "Drawing in the brand", done: "Drew in the brand", skipped: "Skipped the pictures", detail: "F13 draws the pictures, Gemini renders the characters" },
  { id: "guide", label: "Write the guideline", doing: "Writing the guideline", done: "Wrote the guideline", skipped: "Skipped the guideline", detail: "Brand core, color jobs, type, voice, mascot concept and states" },
];

export const stageInfo = (id: Stage): StageInfo => STAGES.find((s) => s.id === id)!;

/** A step that was running when the build stopped: "Stopped while understanding the brand". */
export function stoppedTitle(info: StageInfo, lost: boolean): string {
  const doing = info.doing.charAt(0).toLowerCase() + info.doing.slice(1);
  return `${lost ? "Lost the connection while" : "Stopped while"} ${doing}`;
}

export type FeedHandlers = {
  /** The stream (re)started: every connect replays the whole run, so what follows until replayed() is the past. */
  reset(): void;
  /** The past is complete; what comes from now on is live. */
  replayed(): void;
  /** live is false while a connect replays what already happened. */
  event(e: RunEvent, live: boolean): void;
  /** The stream is gone for good (the run is unknown, e.g. after a restart). */
  lost(): void;
};

/** Where a build page gets its events from: the live run, or a replay in the preview. */
export type RunFeed = {
  startedAt: number;
  /** The run's clock; a replay runs it faster. */
  now(): number;
  connect(h: FeedHandlers): () => void;
  /**
   * null when the answer arrived, otherwise what went wrong. For the sources question, `urls` are the reference pages
   * and `files` the ids of the files the card shows as ready: only those are used.
   */
  answer(questionId: string, optionId: string, comment?: string, urls?: SourceUrl[], files?: string[]): Promise<string | null>;
  /** Add one file to the run's own sources: as the server stored it, or what went wrong. */
  upload(file: File): Promise<UploadedFile | { error: string }>;
  /** Take one file back out; null when it is gone, otherwise what went wrong. */
  remove(fileId: string): Promise<string | null>;
  /** The files the run already holds for its own sources, so a card that comes back (a reload) shows them again. */
  files(): Promise<UploadedFile[]>;
};

export type UploadedFile = { id: string; name: string; size: number };

/**
 * Typical seconds per step without the person's answers. Measured from the file times of the twenty
 * repositories built on 28 and 29 November 2026: six to eight minutes from look to guideline. Own sources
 * take no time of their own unless the person adds some (READ_SOURCES_S).
 */
export const TYPICAL: Record<Stage, number> = { look: 20, read: 30, brand: 100, company: 90, sources: 2, taste: 30, plan: 30, choose: 70, draw: 95, guide: 100 };
/** Reading the person's own sources and understanding the brand and the company once more with them. */
export const READ_SOURCES_S = 120;

/** The way to the end: steps in one slot run side by side, so the slot takes as long as its slowest step. */
export const PATH: Stage[][] = [["look"], ["read"], ["brand", "company"], ["sources"], ["taste"], ["plan"], ["choose", "draw"], ["guide"]];

/** `typical` stands in for TYPICAL when this run's step has more to do than usual. */
export type StageState = { state: "waiting" | "running" | "done"; ms?: number; startAt?: number; typical?: number };
export type StageStatus = Record<Stage, StageState>;

/** When a question closes (run time, ms) and how long it waits in all. */
export type Deadline = { closesAt: number; waitMs: number };

export type RunState = {
  status: StageStatus;
  /** Steps in the order they started. */
  order: Stage[];
  /** Run time in ms up to which the build is known to have come: the latest end of a finished step. */
  cursor: number;
  look?: Extract<RunEvent, { type: "look" }>;
  read?: Extract<RunEvent, { type: "read" }>;
  brand?: Extract<RunEvent, { type: "brand" }>;
  company?: Extract<RunEvent, { type: "company" }>;
  plan?: Extract<RunEvent, { type: "plan" }>;
  question?: Extract<RunEvent, { type: "question" }>;
  answered?: Answered;
  tasteAsked: Question[];
  tasteAnswers: Record<string, Answered>;
  /** The question for the person's own sources, its answer, and what reading them gave. */
  sourcesAsked?: Question;
  sourcesAnswer?: Answered;
  sources?: Extract<RunEvent, { type: "sources" }>;
  /** Questions that wait only so long, by id. */
  deadlines: Record<string, Deadline>;
  visuals: Visual[];
  done?: Extract<RunEvent, { type: "done" }>;
  error?: string;
  /** The error is the lost connection, not the build's own. */
  lost?: boolean;
  /** Run time when the build stopped: when the error arrived, or for a replayed one the last moment known. */
  endedAt?: number;
};

export const initialState = (): RunState => ({
  status: Object.fromEntries(STAGES.map((s) => [s.id, { state: "waiting" }])) as StageStatus,
  order: [],
  cursor: 0,
  visuals: [],
  tasteAsked: [],
  tasteAnswers: {},
  deadlines: {},
});

/**
 * One event into the state. `at` is the run time (ms) when the event arrived live; it is null while a
 * connect replays the past, and then a step's start is taken from the steps that finished before it.
 */
export function reduce(s: RunState, e: RunEvent, at: number | null = null): RunState {
  switch (e.type) {
    case "stage": {
      const prev = s.status[e.stage];
      const order = s.order.includes(e.stage) ? s.order : [...s.order, e.stage];
      if (e.status === "start") {
        const startAt = at === null ? s.cursor : Math.max(s.cursor, at);
        return { ...s, order, status: { ...s.status, [e.stage]: { state: "running", startAt } } };
      }
      const startAt = prev.startAt ?? s.cursor;
      const cursor = Math.max(s.cursor, startAt + (e.ms ?? 0));
      return { ...s, order, cursor, status: { ...s.status, [e.stage]: { state: "done", ms: e.ms, startAt } } };
    }
    case "visual":
      return { ...s, visuals: [...s.visuals, e] };
    case "error":
      return { ...s, error: e.message, endedAt: at ?? s.cursor };
    case "question": {
      const deadlines = e.closesAt !== undefined && e.waitMs ? { ...s.deadlines, [e.question.id]: { closesAt: e.closesAt, waitMs: e.waitMs } } : s.deadlines;
      if (e.question.kind === "taste") return { ...s, deadlines, tasteAsked: [...s.tasteAsked.filter((q) => q.id !== e.question.id), e.question] };
      return e.question.kind === "sources" ? { ...s, deadlines, sourcesAsked: e.question } : { ...s, deadlines, question: e };
    }
    case "answered": {
      if (e.questionId.startsWith("taste-")) return { ...s, tasteAnswers: { ...s.tasteAnswers, [e.questionId]: e } };
      if (e.questionId !== "sources") return { ...s, answered: e };
      // With own sources the step goes on for a while after the answer: its time counts from there. Replayed, the
      // answer's moment comes with the event, so the minutes spent adding files do not count as reading time.
      const st = s.status.sources;
      if (e.optionId !== "use" || st.state !== "running") return { ...s, sourcesAnswer: e };
      const when = at ?? e.answeredAt ?? null;
      const asked = when !== null && st.startAt !== undefined ? Math.max(0, when - st.startAt) / 1000 : 0;
      return { ...s, sourcesAnswer: e, status: { ...s.status, sources: { ...st, typical: asked + READ_SOURCES_S } } };
    }
    default:
      return { ...s, [e.type]: e };
  }
}

/** The question that waits for the person right now, if any. */
export function pendingQuestion(s: RunState): Question | null {
  if (s.done || s.error) return null;
  if (s.sourcesAsked && !s.sourcesAnswer) return s.sourcesAsked;
  const taste = s.tasteAsked.find((q) => !s.tasteAnswers[q.id]);
  if (taste) return taste;
  if (s.question && !s.answered) return s.question.question;
  return null;
}

/** Milliseconds until inherit decides a question itself, or null when it waits without a limit. */
export function timeLeft(s: RunState, questionId: string, runMs: number): number | null {
  const d = s.deadlines[questionId];
  return d ? Math.max(0, d.closesAt - runMs) : null;
}

const typicalOf = (id: Stage, st: StageState) => st.typical ?? TYPICAL[id];

/** Seconds a step still needs. A running step never counts down to zero: it is not done until it says so. */
export function stageLeft(id: Stage, st: StageState, runMs: number): number {
  const typical = typicalOf(id, st);
  if (st.state === "done") return 0;
  if (st.state === "waiting") return typical;
  const spent = Math.max(0, runMs - (st.startAt ?? runMs)) / 1000;
  return Math.max(typical - spent, Math.min(12, typical * 0.2));
}

/** Seconds left on the way to the end, without the time the person takes to answer. */
export function secondsLeft(status: StageStatus, runMs: number): number {
  return PATH.reduce((sum, slot) => sum + Math.max(...slot.map((id) => stageLeft(id, status[id], runMs))), 0);
}

/** True when a running step has taken clearly longer than usual; the estimate then says so instead of guessing. */
export function runningLate(status: StageStatus, runMs: number): boolean {
  return STAGES.some(({ id }) => {
    const st = status[id];
    return st.state === "running" && (runMs - (st.startAt ?? runMs)) / 1000 > typicalOf(id, st) * 1.6 + 20;
  });
}

export function leftLabel(seconds: number): string {
  if (seconds < 45) return "Less than a minute left";
  return `About ${Math.max(1, Math.round(seconds / 60))} min left`;
}

/** One slot of the progress bar: its share of the typical whole and how full it is (0 to 1). */
export type Slot = { stages: Stage[]; share: number; fill: number; state: "waiting" | "running" | "done" };

export function slots(status: StageStatus, runMs: number): Slot[] {
  const total = PATH.reduce((sum, slot) => sum + Math.max(...slot.map((id) => TYPICAL[id])), 0);
  return PATH.map((stages) => {
    const typical = Math.max(...stages.map((id) => TYPICAL[id]));
    const states = stages.map((id) => status[id].state);
    const state = states.every((x) => x === "done") ? "done" : states.some((x) => x !== "waiting") ? "running" : "waiting";
    const left = Math.max(...stages.map((id) => stageLeft(id, status[id], runMs)));
    // A running slot fills with the time spent, but stops short of full until its steps say they are done.
    // Its share of the bar stays as usual; how full it is follows the time this run's steps really need.
    const needs = Math.max(...stages.map((id) => typicalOf(id, status[id])));
    const fill = state === "done" ? 1 : state === "waiting" ? 0 : Math.min(0.92, Math.max(0.04, 1 - left / needs));
    return { stages, share: typical / total, fill, state };
  });
}

/** Share of the whole build that is behind us, for the thin line under the bar. */
export function progressShare(status: StageStatus, runMs: number): number {
  return slots(status, runMs).reduce((sum, s) => sum + s.share * s.fill, 0);
}

/** m:ss for a run time in ms. */
export function clock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** A step's duration for its line: 14s, or 2m 05s. */
export function took(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
}

/** The label a host is known by: acme from www.acme.com or acme.co.uk. */
export function hostLabel(host: string): string {
  const parts = host.toLowerCase().replace(/^www\./, "").split(".").filter(Boolean);
  if (parts.length > 2 && ["co", "com", "org", "net", "ac", "gov", "edu"].includes(parts[parts.length - 2])) parts.pop();
  return parts.length > 1 ? parts[parts.length - 2] : (parts[0] ?? "");
}

const letters = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");

/**
 * The company's name from the page title: the part of it that matches the host, so "Home | Acme" on
 * acme.com is Acme and never Home. null when no part matches; the page then shows the host.
 */
export function nameFromTitle(title: string, host: string): string | null {
  const label = letters(hostLabel(host));
  if (!label) return null;
  const parts = title.split(/\s[|·–—:-]\s|[|·–—]/).map((p) => p.trim()).filter((p) => p && p.length <= 24);
  const same = parts.find((p) => letters(p) === label);
  // getacme.com for "Acme", or "Acme Inc" for acme.com, but never a sentence that only mentions the name.
  const near = parts.find((p) => {
    const l = letters(p);
    return l.length >= 3 && (label.includes(l) || (l.startsWith(label) && l.length <= label.length + 4));
  });
  return same ?? near ?? null;
}

/** Colors with the most color in them first; greys and near-white come last. */
export function vivid(colors: string[], max = 3): string[] {
  const chroma = (hex: string) => {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return -1;
    const n = Number.parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return Math.max(r, g, b) - Math.min(r, g, b);
  };
  return [...new Set(colors.map((c) => c.toLowerCase()))]
    .filter((c) => chroma(c) >= 0)
    .sort((a, b) => chroma(b) - chroma(a))
    .slice(0, max);
}

const SYSTEM_SANS = new Set(["-apple-system", "system-ui", "blinkmacsystemfont", "ui-sans-serif", "sans-serif"]);
const SYSTEM_MONO = new Set(["ui-monospace", "monospace"]);

/** Font families as a person reads them: CSS stacks split, quotes gone, the system's own fonts named as such. */
export function fontNames(fonts: string[]): string[] {
  const names = fonts
    .flatMap((f) => f.split(","))
    .map((f) => f.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean)
    .map((f) => (SYSTEM_SANS.has(f.toLowerCase()) ? "System font" : SYSTEM_MONO.has(f.toLowerCase()) ? "System mono" : f));
  return [...new Set(names)];
}

/** The draw step's tiles: one per planned picture, matched to the drawings by title (the n-th of a title to the n-th), then any extra drawing. */
export function drawTiles(planned: string[], visuals: Visual[]): { title: string; visual?: Visual }[] {
  const pictures = visuals.filter((v) => v.kind !== "mascot");
  const used = new Set<Visual>();
  const tiles = planned.map((title) => {
    const visual = pictures.find((p) => p.title === title && !used.has(p));
    if (visual) used.add(visual);
    return { title, visual };
  });
  return [...tiles, ...pictures.filter((p) => !used.has(p)).map((visual) => ({ title: visual.title, visual }))];
}
