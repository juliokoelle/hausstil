"use client";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import type { Question, Stage } from "@/lib/pipeline.ts";
import { TasteCard } from "./TasteCard.tsx";
import { PrivateLink } from "./PrivateLink.tsx";
import { ThemeToggle } from "./ThemeToggle.tsx";
import { linkKeyFor } from "@/lib/private-link.ts";
import { recallLink } from "@/lib/public-build.ts";
import { LiquidGlass } from "./run/LiquidGlass.tsx";
import type { Poster } from "./run/LiquidGlass.tsx";
import { BrandFound, CompanyFound, DrawFound, Figure, GuideFound, LookFound, PlanFound, ReadFound, Skeleton, SourcesFound, Working, pictureItems } from "./run/Found.tsx";
import type { Open } from "./run/Found.tsx";
import { Lightbox } from "./run/Lightbox.tsx";
import type { Shown } from "./run/Lightbox.tsx";
import { SEND_FAILED, liveFeed } from "./run/live-feed.ts";
import { SourcesChoice } from "./run/Sources.tsx";
import { TimeBar, TimeLine } from "./run/TimeLeft.tsx";
import { STAGES, clock, initialState, leftLabel, nameFromTitle, pendingQuestion, progressShare, reduce, runningLate, secondsLeft, slots, stageInfo, stoppedTitle, timeLeft, took, vivid } from "./run/model.ts";
import type { Answered, Deadline, RunFeed, RunState, StageState } from "./run/model.ts";

export type { RunFeed } from "./run/model.ts";

type Answer = (questionId: string, optionId: string, comment?: string) => Promise<string | null>;
type QuestionRef = (el: HTMLElement | null) => void;

/** An answer that never throws: whatever goes wrong comes back as a line for the person. */
async function send(answer: Answer, questionId: string, optionId: string, comment?: string): Promise<string | null> {
  try {
    return await answer(questionId, optionId, comment);
  } catch {
    return SEND_FAILED;
  }
}

const LOST = "The connection to this build was lost. Start it again if it does not come back.";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Two columns, with the stage staying in place while the log grows: the same query as in run.css. */
const WIDE = "(min-width: 900px) and (min-height: 720px)";
/** inherit's own colors on the stage until the brand's arrive (the hero aura of the website). */
const INHERIT_AURA = ["#3a2bd8", "#ff4a2e", "#7c4dff"];
/** How long the ready moment stays before the showroom opens. */
const OPEN_AFTER_MS = 4000;
/** The pair just chosen stays this long with its choice before the next one comes. */
const HOLD_MS = 650;
/** A pair that has just come in takes no click for this long: the pointer is still where the last choice was. */
const FRESH_MS = 250;
const noSubscribe = () => () => {};

/** A key that answers the open question, unless the person types, holds a modifier or looks at a picture. */
function useKeys(on: boolean, handle: (key: string) => boolean) {
  const latest = useRef(handle);
  useEffect(() => {
    latest.current = handle;
  });
  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable]") || document.querySelector("dialog[open]")) return;
      if (latest.current(e.key.toLowerCase())) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [on]);
}

/** One A/B pair. Just in, it shows no hover until the pointer moves and takes no click for a moment. */
function Pair({ q, picked, sending, open, onChoose }: { q: Question; picked?: string; sending: string | null; open: boolean; onChoose: (optionId: string) => void }) {
  const born = useRef(0);
  const [fresh, setFresh] = useState(true);
  useEffect(() => {
    born.current = performance.now();
  }, []);
  const settled = () => performance.now() - born.current >= FRESH_MS;
  const busy = !open || picked !== undefined || sending !== null;
  return (
    <div className="rv-pair" data-fresh={fresh ? "" : undefined} onPointerMove={() => fresh && settled() && setFresh(false)}>
      {q.options.map((o, i) => {
        const chosen = picked === o.id;
        const isSending = sending === `${q.id}:${o.id}`;
        return (
          <button
            key={o.id}
            type="button"
            className="rv-option"
            // aria-disabled, not disabled: focus stays on the choice while it is sent.
            aria-disabled={busy || undefined}
            aria-pressed={chosen}
            data-sending={isSending ? "" : undefined}
            data-chosen={chosen ? "" : undefined}
            data-other={picked !== undefined && !chosen ? "" : undefined}
            onClick={() => {
              if (!busy && settled()) onChoose(o.id);
            }}
            aria-label={`${o.name}: ${o.why}`}
          >
            {o.preview ? <TasteCard p={o.preview} label={o.name} compact /> : null}
            <span className="rv-option-name">
              <span className="rv-option-key num" aria-hidden>{i === 0 ? "A" : "B"}</span>
              {o.name}
              {isSending ? <span className="rv-spinner" aria-hidden /> : chosen ? <span className="rv-tag rv-tag-you">Chosen</span> : null}
            </span>
            <span className="rv-option-why">{o.why}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Four A/B choices in the brand. Pointing is enough; every choice becomes a rule. */
function TasteChoice({ answer, asked, answers, done, deadlines, runMs, questionRef }: {
  answer: Answer; asked: Question[]; answers: Record<string, Answered>; done: boolean; deadlines: Record<string, Deadline>; runMs: number; questionRef: QuestionRef;
}) {
  const current = done ? undefined : asked.find((q) => !answers[q.id]);
  const last = asked[asked.length - 1];
  const lastAnswer = last ? answers[last.id] : undefined;
  // On screen: the pair that waits, or else the one the person chose last, until the step is over.
  const target = current?.id ?? (!done && last && lastAnswer && !lastAnswer.auto ? last.id : undefined);
  const [shownId, setShownId] = useState(target);
  // What the person chose, until the stream says so: a second tap must not send a second answer.
  const [sent, setSent] = useState<{ q: string; o: string } | null>(null);
  const [sending, setSending] = useState<string | null>(null);
  const [error, setError] = useState<{ q: string; text: string } | null>(null);
  const chosenAt = useRef(new Map<string, number>());
  const focusInside = useRef(false);
  const box = useRef<HTMLDivElement>(null);

  // An answer from elsewhere (another tab, Slack, inherit itself) counts from when it arrives.
  useEffect(() => {
    for (const id of Object.keys(answers)) if (!chosenAt.current.has(id)) chosenAt.current.set(id, performance.now());
  }, [answers]);

  // The pair just chosen stays a moment with its choice; only then the next one comes, so it never lands under the pointer.
  useEffect(() => {
    if (shownId === target) return;
    const leaving = shownId ? answers[shownId] : undefined;
    const chose = shownId !== undefined && ((leaving !== undefined && !leaving.auto) || sent?.q === shownId);
    const since = shownId ? chosenAt.current.get(shownId) : undefined;
    const wait = chose && since !== undefined ? Math.max(0, since + HOLD_MS - performance.now()) : 0;
    const t = setTimeout(() => setShownId(target), wait);
    return () => clearTimeout(t);
  }, [target, shownId, answers, sent]);

  const shown = asked.find((q) => q.id === shownId);
  const open = Boolean(current && shown && shown.id === current.id);
  const picked = shown ? answers[shown.id]?.optionId || (sent?.q === shown.id ? sent.o : undefined) : undefined;

  // After the person's own choice, focus moves on with them: to the next pair, or after the last one to what they chose.
  useEffect(() => {
    if (!focusInside.current || (shown && answers[shown.id])) return;
    focusInside.current = false;
    box.current?.querySelector<HTMLElement>(shown ? ".rv-ask-title" : ".rv-picks")?.focus({ preventScroll: true });
  }, [shown?.id]);

  async function choose(q: Question, optionId: string) {
    if (sending || sent?.q === q.id || answers[q.id]) return;
    focusInside.current = Boolean(box.current?.contains(document.activeElement));
    chosenAt.current.set(q.id, performance.now());
    setSent({ q: q.id, o: optionId });
    setSending(`${q.id}:${optionId}`);
    setError(null);
    const failed = await send(answer, q.id, optionId);
    setSending(null);
    if (!failed) return;
    // Not taken: the pair is open again, with the reason under it.
    chosenAt.current.delete(q.id);
    setSent((s) => (s?.q === q.id ? null : s));
    setError({ q: q.id, text: failed });
  }

  useKeys(open && !sending && sent?.q !== shown?.id, (key) => {
    const o = shown?.options[key === "a" ? 0 : key === "b" ? 1 : -1];
    if (!o || !shown) return false;
    void choose(shown, o.id);
    return true;
  });

  const deadline = shown ? deadlines[shown.id] : undefined;
  const left = deadline ? Math.max(0, deadline.closesAt - runMs) : null;
  const chips = asked.flatMap((q) => {
    const o = q.id !== shownId ? q.options.find((x) => x.id === answers[q.id]?.optionId) : undefined;
    return o ? [{ id: q.id, title: q.title, label: o.name }] : [];
  });
  const skipped = asked.filter((q) => answers[q.id] && !answers[q.id].optionId).length;

  return (
    <div className="rv-found" ref={box}>
      {shown ? (
        <div ref={open ? questionRef : undefined} id={open ? "rv-question" : undefined} key={shown.id} className="rv-ask rv-in">
          {open && deadline && left !== null ? <TimeBar left={left} wait={deadline.waitMs} /> : null}
          <div className="rv-ask-head">
            <h3 className="rv-ask-title" tabIndex={-1}>{shown.title}</h3>
            {shown.step ? (
              <span className="rv-ask-step num" aria-label={`Choice ${shown.step.index} of ${shown.step.total}`}>
                {Array.from({ length: shown.step.total }, (_, i) => <i key={i} data-on={i < shown.step!.index ? "" : undefined} />)}
                {shown.step.index} of {shown.step.total}
              </span>
            ) : null}
          </div>
          <p className="rv-ask-sub">Point at the one that feels like you. Every choice becomes a rule.</p>
          <Pair q={shown} picked={picked} sending={sending} open={open} onChoose={(o) => void choose(shown, o)} />
          {left !== null ? <TimeLine left={left} then="inherit decides" hidden={!open} /> : null}
          {error?.q === shown.id ? <p role="alert" className="rv-error-line">{error.text}</p> : null}
        </div>
      ) : null}
      {chips.length ? (
        <ul className="rv-picks" aria-label="Your taste" tabIndex={-1}>
          {chips.map((p) => <li key={p.id} className="rv-pick" title={p.title}>{p.label}</li>)}
        </ul>
      ) : null}
      {skipped && !open ? (
        <p className="rv-meta">{chips.length ? "You were away, so the rest keep the brand's defaults." : "No taste choices this time: you were away, so the brand's defaults stay."}</p>
      ) : null}
    </div>
  );
}

type Pick = { picked: string | null; comment: string };

/** The person stays in the loop: three directions with reasons, one choice, an optional note. */
function MascotChoice({ answer, question, answered, final, fileUrl, pick, setPick, deadline, runMs, questionRef }: {
  answer: Answer; question: Question; answered?: Answered; final: string | null; fileUrl: (p: string) => string;
  pick: Pick; setPick: React.Dispatch<React.SetStateAction<Pick>>; deadline?: Deadline; runMs: number; questionRef: QuestionRef;
}) {
  const [sending, setSending] = useState(false);
  // Sent and taken, until the answer comes back on the stream.
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selected = question.options.find((o) => o.id === pick.picked && o.file);
  const chosen = question.options.find((o) => o.id === answered?.optionId);
  const locked = sending || sent;

  async function choose() {
    if (!selected || locked) return;
    setSending(true);
    setError(null);
    const failed = await send(answer, question.id, selected.id, pick.comment.trim() || undefined);
    setSending(false);
    if (failed) setError(failed);
    else setSent(true);
  }

  useKeys(!answered && !locked, (key) => {
    const o = question.options[["1", "2", "3"].indexOf(key)];
    if (!o?.file) return false;
    setPick((p) => ({ ...p, picked: o.id }));
    return true;
  });

  if (answered) {
    const others = question.options.filter((o) => o.id !== chosen?.id);
    const file = final ?? chosen?.file ?? null;
    return (
      <div className="rv-found rv-chosen rv-in">
        <div className="rv-chosen-main">
          {file ? <Figure src={fileUrl(file)} alt={final ? `${chosen?.name ?? "The mascot"}, drawn in the brand` : (chosen?.name ?? "The mascot")} className="rv-chosen-fig" /> : <span className="rv-chosen-fig rv-fig-none">Could not be drawn</span>}
          <div>
            <p className="rv-chosen-name">{chosen?.name ?? "Mascot"}</p>
            <p className="rv-chosen-concept">{chosen?.concept}</p>
            <p className="rv-meta">
              {answered.auto ? `You were away, so inherit chose ${chosen?.name ?? "one"}.` : "Chosen"}
              {answered.comment ? <>, with your note &ldquo;{answered.comment}&rdquo;</> : null}
              {answered.auto ? null : final ? (answered.comment ? ". Refined with your note." : ".") : answered.comment ? ". Drawing it once more with your note." : "."}
            </p>
          </div>
        </div>
        {others.length ? (
          <ul className="rv-chosen-others" aria-label="The other ideas">
            {others.map((o) => (
              <li key={o.id}>
                {o.file ? <Figure src={fileUrl(o.file)} className="rv-other-fig" /> : <span className="rv-other-fig rv-fig-none" aria-hidden />}
                <span>{o.name}</span>
              </li>
            ))}
          </ul>
        ) : null}
        <p className="rv-meta">More ideas and changes in the mascot studio on the brand page.</p>
      </div>
    );
  }

  const left = deadline ? Math.max(0, deadline.closesAt - runMs) : null;
  return (
    <div className="rv-found">
      <form
        ref={questionRef}
        id="rv-question"
        className="rv-ask rv-in"
        aria-labelledby="rv-mascot-title"
        onSubmit={(e) => {
          e.preventDefault();
          void choose();
        }}
      >
        {deadline && left !== null ? <TimeBar left={left} wait={deadline.waitMs} /> : null}
        <div className="rv-ask-head">
          <h3 id="rv-mascot-title" className="rv-ask-title" tabIndex={-1}>{question.title}</h3>
        </div>
        <p className="rv-ask-sub">Three directions, each with a reason. The pictures keep drawing while you decide.</p>
        {/* Native radios: the arrow keys move between the figures, Enter chooses. */}
        <fieldset
          className="rv-figs"
          onKeyDown={(e) => {
            if (e.key !== "Enter" || !(e.target as HTMLElement).matches("input[type=radio]")) return;
            e.preventDefault();
            void choose();
          }}
        >
          <legend className="vh">Mascot ideas</legend>
          {question.options.map((o, i) => (
            <label key={o.id} className="rv-fig" data-checked={pick.picked === o.id ? "" : undefined} data-off={o.file ? undefined : ""}>
              <input
                type="radio"
                className="rv-fig-input"
                name={`rv-mascot-${question.id}`}
                value={o.id}
                checked={pick.picked === o.id}
                disabled={!o.file}
                onChange={() => {
                  if (!locked) setPick((p) => ({ ...p, picked: o.id }));
                }}
                aria-label={o.name}
                aria-describedby={`rv-fig-${o.id}`}
              />
              {o.file ? <Figure src={fileUrl(o.file)} className="rv-fig-stage" /> : <span className="rv-fig-stage rv-fig-none">Could not be drawn</span>}
              <span className="rv-fig-name"><span className="rv-option-key num" aria-hidden>{i + 1}</span>{o.name}</span>
              <span id={`rv-fig-${o.id}`} className="rv-fig-concept">{o.concept}</span>
            </label>
          ))}
        </fieldset>
        <div className="rv-compose" data-open={selected ? "" : undefined}>
          {selected ? <p className="rv-compose-why"><b>Why {selected.name}:</b> {selected.why}</p> : <p className="rv-compose-why">Pick one to see why it fits.</p>}
          <div className="rv-compose-row">
            <label className="rv-field">
              <span>A note for the drawing (optional)</span>
              <input className="rv-input" placeholder="e.g. rounder, no padlock" value={pick.comment} onChange={(e) => setPick((p) => ({ ...p, comment: e.target.value }))} maxLength={300} readOnly={locked} />
            </label>
            <button type="submit" className="rv-btn rv-btn-primary" aria-disabled={!selected || locked || undefined}>
              {sending ? <span className="rv-spinner rv-spinner-on" aria-hidden /> : null}
              {selected ? `Choose ${selected.name}` : "Choose one"}
            </button>
          </div>
        </div>
        {left !== null ? <TimeLine left={left} then="inherit picks one and the build goes on" /> : <p className="rv-meta">If you step away, inherit picks one for you and the build goes on.</p>}
      </form>
      {error ? <p role="alert" className="rv-error-line">{error}</p> : null}
    </div>
  );
}

function StepIcon({ st, asking, ended, stopped, skipped }: { st: StageState; asking: boolean; ended: boolean; stopped: boolean; skipped: boolean }) {
  if (skipped) return <span className="rv-icon rv-icon-skip" aria-hidden />;
  if (st.state === "done") {
    return <span className="rv-icon rv-icon-done" aria-hidden><svg viewBox="0 0 16 16"><path d="M3.5 8.4 6.6 11.4 12.5 4.8" /></svg></span>;
  }
  if (ended && stopped) return <span className="rv-icon rv-icon-stop" aria-hidden>!</span>;
  if (ended) return <span className="rv-icon rv-icon-skip" aria-hidden />;
  if (asking) return <span className="rv-icon rv-icon-ask" aria-hidden />;
  return <span className="rv-icon rv-icon-run" aria-hidden />;
}

export function RunView({ id, elapsedMs, hasLink = false, feed: given, autoOpen = true }: { id: string; elapsedMs?: number; hasLink?: boolean; feed?: RunFeed; autoOpen?: boolean }) {
  const router = useRouter();
  // The run's own start, so a reload keeps counting from where it was.
  const [feed] = useState<RunFeed>(() => given ?? liveFeed(id, elapsedMs));
  const [state, setState] = useState<RunState>(initialState);
  const [now, setNow] = useState(() => feed.startedAt);
  const [mounted, setMounted] = useState(false);
  const [stay, setStay] = useState(false);
  const [toOpen, setToOpen] = useState(Math.ceil(OPEN_AFTER_MS / 1000));
  const [questionEl, setQuestionEl] = useState<HTMLElement | null>(null);
  const [questionInView, setQuestionInView] = useState(true);
  // Held here, not in the question, so nothing the person picked or typed is lost if the question is drawn anew.
  const [pick, setPick] = useState<Pick>({ picked: null, comment: "" });
  const [shownPictures, setShownPictures] = useState<Shown | null>(null);
  const logRef = useRef<HTMLElement>(null);
  const endTitle = useRef<HTMLHeadingElement>(null);
  const openLink = useRef<HTMLAnchorElement>(null);
  const follow = useRef(false);
  const userScrollUntil = useRef(0);
  const linkKey = linkKeyFor.run(id);
  // The private link lives in this browser. The server knows there is one, so the page keeps its room until the browser is read.
  const linkHere = useSyncExternalStore(noSubscribe, () => recallLink(linkKey) !== null, () => hasLink);

  useEffect(() => {
    setMounted(true);
    setNow(feed.now());
    // Where the stage stays in place, the log may follow the newest step from the start.
    follow.current = window.matchMedia(WIDE).matches;
  }, [feed]);

  useEffect(() => {
    // What a connect replays is gathered here and shown at once, so nothing on the page starts over on a reconnect.
    let draft: RunState | null = null;
    return feed.connect({
      reset: () => {
        draft = initialState();
      },
      replayed: () => {
        if (!draft) return;
        const past = draft;
        draft = null;
        setState(past);
      },
      event: (e, live) => {
        if (draft && !live) {
          draft = reduce(draft, e, null);
          return;
        }
        // The clock is read when the event arrives, not whenever React gets to it.
        const at = live ? feed.now() - feed.startedAt : null;
        setState((s) => reduce(s, e, at));
      },
      lost: () => {
        const at = feed.now() - feed.startedAt;
        setState((s) => (s.done || s.error ? s : { ...s, error: LOST, lost: true, endedAt: at }));
      },
    });
  }, [feed]);

  useEffect(() => {
    if (state.done || state.error) return;
    const t = setInterval(() => setNow(feed.now()), 500);
    return () => clearInterval(t);
  }, [state.done, state.error, feed]);

  // The ready moment, then the showroom, with the seconds counting down where everyone sees them.
  const counting = Boolean(state.done) && autoOpen && !stay;
  const doneHost = state.done?.host;
  useEffect(() => {
    if (!counting || !doneHost) return;
    const until = performance.now() + OPEN_AFTER_MS;
    setToOpen(Math.ceil(OPEN_AFTER_MS / 1000));
    const t = setInterval(() => {
      const left = until - performance.now();
      if (left > 0) setToOpen(Math.ceil(left / 1000));
      else {
        clearInterval(t);
        router.push(`/b/${doneHost}`);
      }
    }, 200);
    return () => clearInterval(t);
  }, [counting, doneHost, router]);

  // Follow the newest step while the person watches the end of the log; leave them alone once they scroll up.
  // Only their own scrolling (wheel, touch, keys, the scroll bar) decides that, never the page's own.
  useEffect(() => {
    const el = logRef.current;
    if (!el) return;
    const below = () => el.getBoundingClientRect().bottom + 24 - window.innerHeight;
    const intent = () => {
      userScrollUntil.current = performance.now() + 700;
    };
    const keys = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
    const onKey = (e: KeyboardEvent) => {
      // Keys scroll the page only when no control takes them (the glass takes the arrows itself).
      if (!e.defaultPrevented && keys.has(e.key) && !(e.target as HTMLElement | null)?.closest("input, textarea, select, button, a, [contenteditable]")) intent();
    };
    // A press on the page itself is the scroll bar.
    const onPointer = (e: PointerEvent) => {
      if (e.target === document.documentElement) intent();
    };
    const onScroll = () => {
      if (performance.now() < userScrollUntil.current) follow.current = below() < 160;
    };
    window.addEventListener("wheel", intent, { passive: true });
    window.addEventListener("touchmove", intent, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(() => {
      const by = below();
      if (follow.current && by > 0) window.scrollBy({ top: by, behavior: still() ? "auto" : "smooth" });
    });
    ro.observe(el);
    return () => {
      window.removeEventListener("wheel", intent);
      window.removeEventListener("touchmove", intent);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
    };
  }, []);

  // The end, ready or stopped, comes into view for everyone, and focus goes to it: it holds the way on.
  const ended = Boolean(state.done || state.error);
  useEffect(() => {
    if (!ended) return;
    const end = document.getElementById("rv-end");
    end?.scrollIntoView({ block: "nearest", behavior: still() ? "auto" : "smooth" });
    end?.querySelector<HTMLElement>(".rv-end-title")?.focus({ preventScroll: true });
  }, [ended]);

  // A new question comes into view for whoever follows the log; everyone else gets the "Your turn" button.
  useEffect(() => {
    if (questionEl && follow.current) questionEl.scrollIntoView({ block: "nearest", behavior: still() ? "auto" : "smooth" });
  }, [questionEl]);
  useEffect(() => {
    if (!questionEl) {
      setQuestionInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setQuestionInView(entry.isIntersecting), { threshold: 0.25 });
    io.observe(questionEl);
    return () => io.disconnect();
  }, [questionEl]);

  const asking = pendingQuestion(state);
  const host = state.look?.host;
  const fileUrl = (p: string) => `/api/brands/${host}/file?path=${encodeURIComponent(p)}`;
  // The clock stops with the build: at its end, or where it stopped.
  const runMs = state.done ? state.done.ms : state.endedAt !== undefined ? state.endedAt : mounted ? Math.max(0, now - feed.startedAt) : 0;
  const stopped = Boolean(state.error);
  const done = state.done;
  const name = state.brand?.name ?? (state.look ? (nameFromTitle(state.look.title, state.look.host) ?? state.look.host) : null);
  const running = STAGES.filter((s) => state.status[s.id].state === "running").map((s) => s.id);
  const mascot = state.visuals.find((v) => v.kind === "mascot" && v.file);
  const paper = state.brand?.colors.find((c) => c.role === "background")?.hex ?? "#ffffff";
  const accent = vivid(state.brand?.colors.map((c) => c.hex) ?? [], 1)[0] ?? "#6a3cf5";
  const waitLeft = asking ? timeLeft(state, asking.id, runMs) : null;
  const figure = done && mascot?.file && host ? `/api/brands/${host}/file?path=${encodeURIComponent(mascot.file)}` : null;

  const poster: Poster = useMemo(() => {
    const brandHex = state.brand?.colors.map((c) => c.hex) ?? [];
    return {
      word: name ?? "inherit.",
      aura: brandHex.length ? vivid(brandHex) : state.look ? vivid(state.look.colors) : INHERIT_AURA,
      figure,
    };
  }, [name, state.brand, state.look, figure]);

  const both = (a: Stage, b: Stage) => running.includes(a) && running.includes(b);
  const nowLine = state.error
    ? state.lost ? "The connection was lost" : "The build stopped"
    : done
      ? "The brand is ready"
      : asking
        ? asking.title
        : both("brand", "company")
          ? "Understanding the brand and the company"
          : both("choose", "draw")
            ? "Drawing the characters and the pictures"
            : running.length
              ? stageInfo(running[running.length - 1]).doing
              : state.order.length
                ? stageInfo(state.order[state.order.length - 1]).done
                : "Starting the build";
  const kicker = state.error ? "Stopped" : done ? "Ready" : asking ? "Your turn" : "Building the brand";
  // Nothing is known of a run whose connection was lost before its first event.
  const stoppedAt = state.lost
    ? state.order.length ? `Connection lost after ${clock(runMs)}` : "Connection lost"
    : state.order.length ? `Stopped after ${clock(runMs)}` : "Stopped before the first step";
  const estimate = state.error
    ? stoppedAt
    : done
      ? `Built in ${clock(runMs)}`
      : asking
        ? `Waiting for your choice, then ${leftLabel(secondsLeft(state.status, runMs)).toLowerCase()}`
        : runningLate(state.status, runMs)
          ? "Taking longer than usual"
          : leftLabel(secondsLeft(state.status, runMs));
  const share = done ? 1 : progressShare(state.status, runMs);
  const legend = state.brand ? `Colors: ${state.brand.name}` : state.look ? `Colors measured on ${state.look.host}` : "Colors: inherit.";
  const wait = asking ? state.deadlines[asking.id]?.waitMs : undefined;
  const announce = state.error
    ? `The build stopped. ${state.error}`
    : done
      ? counting ? "The showroom opens in a few seconds." : ""
      : asking
        ? asking.kind === "sources"
          ? `Your turn: ${asking.title}.${wait ? ` ${Math.round(wait / 60_000)} minutes to add files or pages, then the build goes on without them.` : ""}`
          : `Your turn: ${asking.title}${wait ? ` ${Math.round(wait / 60_000)} minutes to choose, then inherit decides.` : ""}`
        : (() => {
            const last = [...state.order].reverse().find((s) => state.status[s].state === "done");
            return last ? stageInfo(last).done : "";
          })();

  const toQuestion = () => {
    if (!questionEl) return;
    questionEl.scrollIntoView({ block: "center", behavior: still() ? "auto" : "smooth" });
    questionEl.querySelector<HTMLElement>(".rv-ask-title")?.focus({ preventScroll: true });
  };
  const openPictures: Open = (items, index) => setShownPictures({ items, index });
  const pictures = pictureItems(state.plan, state.visuals, fileUrl, paper);

  // Whoever turns to the end card or the private link stays: the showroom does not open under their hands.
  const keepHere = (e: React.SyntheticEvent) => {
    if (!counting) return;
    const t = e.target as HTMLElement;
    if (t === endTitle.current || t.closest(".rv-stay")) return;
    if (t.closest("#rv-end, .rv-link")) setStay(true);
  };

  const content = (stage: Stage, st: StageState) => {
    const isDone = st.state === "done";
    // Once the step or the whole build is over, nothing is still on its way.
    const over = isDone || stopped || Boolean(done);
    switch (stage) {
      case "look":
        return state.look ? <LookFound look={state.look} src={fileUrl("screenshot.png")} onOpen={openPictures} /> : over ? null : <Skeleton kind="shot" />;
      case "read":
        return state.read ? <ReadFound read={state.read} /> : over ? null : <Skeleton kind="chips" />;
      case "brand":
        return state.brand ? <BrandFound brand={state.brand} /> : over ? null : <Skeleton kind="swatches" />;
      case "company":
        return state.company ? <CompanyFound company={state.company} /> : over ? null : <Skeleton kind="lines" />;
      case "sources":
        if (state.sourcesAsked && !state.sourcesAnswer && !over) {
          return <SourcesChoice feed={feed} question={state.sourcesAsked} deadline={state.deadlines[state.sourcesAsked.id]} runMs={runMs} questionRef={setQuestionEl} />;
        }
        return <SourcesFound answered={state.sourcesAnswer} result={state.sources} reading={!over} />;
      case "taste":
        if (state.tasteAsked.length) return <TasteChoice answer={feed.answer} asked={state.tasteAsked} answers={state.tasteAnswers} done={over} deadlines={state.deadlines} runMs={runMs} questionRef={setQuestionEl} />;
        return isDone ? <p className="rv-meta rv-found">No taste pairs this time; the build went on without them.</p> : null;
      case "plan":
        return state.plan ? <PlanFound plan={state.plan} /> : null;
      case "draw":
        return state.plan?.pictures.length ? <DrawFound plan={state.plan} visuals={state.visuals} fileUrl={fileUrl} paper={paper} finished={over} onOpen={openPictures} /> : null;
      case "choose":
        if (state.question && (state.answered || !over)) {
          return (
            <MascotChoice
              answer={feed.answer}
              question={state.question.question}
              answered={state.answered}
              final={mascot?.file ?? null}
              fileUrl={fileUrl}
              pick={pick}
              setPick={setPick}
              deadline={state.deadlines[state.question.question.id]}
              runMs={runMs}
              questionRef={setQuestionEl}
            />
          );
        }
        if (mascot?.file) {
          return (
            <div className="rv-found rv-chosen">
              <div className="rv-chosen-main">
                <Figure src={fileUrl(mascot.file)} alt={mascot.title} className="rv-chosen-fig" />
                <div><p className="rv-chosen-name">{mascot.title}</p><p className="rv-meta">The company&apos;s own mascot, used as it is.</p></div>
              </div>
            </div>
          );
        }
        return over ? null : <Skeleton kind="figures" />;
      case "guide":
        return isDone ? <GuideFound done pictures={pictures} onOpen={openPictures} /> : over ? null : <GuideFound done={false} pictures={pictures} onOpen={openPictures} />;
    }
  };

  const upcoming = STAGES.filter((s) => state.status[s.id].state === "waiting");

  return (
    <div className="rv" data-link={linkHere ? "" : undefined} style={{ "--rv-fig-acc": accent } as React.CSSProperties} onPointerDownCapture={keepHere} onFocusCapture={keepHere}>
      <header className="bar rv-bar">
        <a href="/" className="rv-wordmark"><span className="rv-mark" aria-hidden />inherit.</a>
        <span className="rv-bar-what">{done ? "Brand ready" : "Building a brand"}</span>
        <span className="rv-bar-time num" aria-hidden>{clock(runMs)}</span>
        <div className="ml-auto"><ThemeToggle /></div>
        <span className="rv-bar-line" style={{ transform: `scaleX(${share})` }} aria-hidden />
      </header>

      <main className="rv-main">
        <aside className="rv-side" aria-label="Status">
          <div className="rv-stage">
            <LiquidGlass poster={poster} celebrate={Boolean(done)} />
            <span className="rv-chip rv-chip-live" data-state={stopped ? "stopped" : done ? "ready" : "live"}><i aria-hidden />{stopped ? "Stopped" : done ? "Ready" : "Live"}</span>
            <span className="rv-chip rv-chip-legend"><span className="rv-chip-dots" aria-hidden>{poster.aura.map((c, i) => <i key={`${c}-${i}`} style={{ background: c }} />)}</span><span className="rv-chip-text">{legend}</span></span>
          </div>
          <section className="rv-status" aria-labelledby="rv-title">
            <h1 id="rv-title" className="vh">{name ? `Building the brand for ${name}` : "Building a brand"}</h1>
            <div className="rv-status-top">
              <span className="rv-kicker" data-tone={asking ? "ask" : stopped ? "stop" : undefined}>{kicker}</span>
              <span className="rv-clock num">{clock(runMs)}</span>
            </div>
            <p className="rv-now">{nowLine}</p>
            <div className="rv-slots" aria-hidden>
              {slots(state.status, runMs).map((s) => (
                <span key={s.stages.join()} className="rv-slot" data-state={s.state} style={{ flexGrow: s.share }} title={s.stages.map((x) => stageInfo(x).label).join(" and ")}>
                  <i style={{ transform: `scaleX(${s.fill})` }} />
                </span>
              ))}
            </div>
            <p className="rv-left num">{estimate}</p>
          </section>
          {/* Stays after the end too, so nothing below it moves when the build is ready. */}
          {linkHere ? <div className="rv-link-slot"><PrivateLink storageKey={linkKey} variant="row" /></div> : null}
        </aside>

        <section ref={logRef} className="rv-log" aria-label="Build log">
          <ol className="rv-steps">
            {state.order.map((stage) => {
              const st = state.status[stage];
              const info = stageInfo(stage);
              const waitsHere = asking !== null && ((asking.kind === "taste" && stage === "taste") || (asking.kind === "mascot" && stage === "choose") || (asking.kind === "sources" && stage === "sources"));
              // A step still running when the build ended did not finish: it says so, with nothing moving any more.
              const cut = st.state === "running" && (stopped || Boolean(done));
              const live = st.state === "running" && !cut;
              // Own sources the person did not add: the step is over, and says it went on without them.
              const skipped = stage === "sources" && st.state === "done" && state.sourcesAnswer?.optionId !== "use";
              const title = skipped ? info.skipped : st.state === "done" ? info.done : cut ? (stopped ? stoppedTitle(info, Boolean(state.lost)) : info.skipped) : waitsHere ? info.label : info.doing;
              // Once own sources are being read, the step's content says what takes the time.
              const detail = live && !waitsHere && !(stage === "sources" && state.sourcesAnswer);
              return (
                <li key={stage} className="rv-step rv-in" data-state={cut ? "cut" : st.state} data-ask={waitsHere ? "" : undefined}>
                  <StepIcon st={st} asking={waitsHere} ended={cut} stopped={stopped} skipped={skipped} />
                  <div className="rv-step-body">
                    <div className="rv-step-head">
                      <h2 className="rv-step-title">{title}</h2>
                      {live && !waitsHere ? <Working /> : null}
                      <span className="rv-step-time num">{st.state === "done" ? took(st.ms ?? 0) : live ? clock(runMs - (st.startAt ?? runMs)) : ""}</span>
                    </div>
                    {detail ? <p className="rv-step-detail">{info.detail}</p> : null}
                    {content(stage, st)}
                  </div>
                </li>
              );
            })}
            {!done && !stopped ? (
              <li className="rv-nowline" aria-hidden>
                <span className="rv-nowline-label">Now</span>
                <span className="rv-nowline-rule" />
                <span className="rv-nowline-left num">{estimate}</span>
              </li>
            ) : null}
            {!done && !stopped
              ? upcoming.map((s) => (
                  <li key={s.id} className="rv-step rv-step-next" data-state="waiting">
                    <span className="rv-icon rv-icon-wait" aria-hidden />
                    <div className="rv-step-body">
                      <div className="rv-step-head">
                        <span className="rv-step-title">{s.label}</span>
                        {s.asks ? <span className="rv-tag rv-tag-you">{s.optional ? "Optional" : "You choose"}</span> : null}
                      </div>
                    </div>
                  </li>
                ))
              : null}
          </ol>

          {/* No role="alert": the status line below already says it once. */}
          {state.error ? (
            <div id="rv-end" className="rv-end rv-end-error rv-in">
              <div className="rv-end-body">
                <p className="rv-end-kicker">{stoppedAt}</p>
                <h2 className="rv-end-title" tabIndex={-1}>Something went wrong</h2>
                <p className="rv-end-text">{state.error}</p>
                <div className="rv-end-actions"><a className="rv-btn rv-btn-primary" href="/start">Try again</a></div>
              </div>
            </div>
          ) : null}

          {done ? (
            <section id="rv-end" className="rv-end rv-in" aria-labelledby="rv-end-title">
              <div className="rv-end-strip" aria-hidden>{(state.brand?.colors ?? []).map((c, i) => <i key={`${c.hex}-${i}`} style={{ background: c.hex, "--i": i } as React.CSSProperties} />)}</div>
              <div className="rv-end-body">
                <div className="rv-end-top">
                  <div>
                    <p className="rv-end-kicker num">Built in {clock(done.ms)} · version {done.version}</p>
                    <h2 id="rv-end-title" ref={endTitle} className="rv-end-title" tabIndex={-1}>{name ?? done.host} is ready</h2>
                    <p className="rv-end-text">The brand system, the company context, a mascot and pictures of the company. Every agent can work from it now.</p>
                  </div>
                  {mascot?.file ? <Figure src={fileUrl(mascot.file)} alt={mascot.title} className="rv-end-mascot" /> : null}
                </div>
                <dl className="rv-stats rv-end-stats">
                  {state.brand ? <div><dt>colors</dt><dd className="num">{state.brand.colors.length}</dd></div> : null}
                  {state.brand ? <div><dt>rules</dt><dd className="num">{state.brand.rules + Object.values(state.tasteAnswers).filter((a) => a.optionId).length}</dd></div> : null}
                  <div><dt>pictures</dt><dd className="num">{state.visuals.filter((v) => v.kind !== "mascot" && v.file).length}</dd></div>
                  {mascot ? <div><dt>mascot</dt><dd>{mascot.title}</dd></div> : null}
                </dl>
                <div className="rv-end-link"><PrivateLink storageKey={linkKey} /></div>
                <div className="rv-end-actions">
                  <a ref={openLink} className="rv-btn rv-btn-primary rv-btn-open" href={`/b/${done.host}`}>
                    {counting ? <span className="rv-countdown" style={{ animationDuration: `${OPEN_AFTER_MS}ms` }} aria-hidden /> : null}
                    <span>Open the showroom</span>
                  </a>
                  {counting ? (
                    <button
                      type="button"
                      className="rv-btn rv-btn-ghost rv-stay"
                      onClick={() => {
                        // Focus moves on before this button goes.
                        openLink.current?.focus();
                        setStay(true);
                      }}
                    >
                      Stay here
                    </button>
                  ) : null}
                </div>
                {counting ? <p className="rv-meta rv-end-count num" aria-hidden>Opens in {toOpen} s</p> : null}
              </div>
            </section>
          ) : null}
        </section>
      </main>

      {asking && !questionInView ? (
        <button type="button" className="rv-turn rv-in" onClick={toQuestion}>
          <span className="rv-turn-dot" aria-hidden />
          <span className="rv-turn-text">Your turn: {asking.kind === "taste" ? "choose the taste" : asking.kind === "sources" ? "add your own sources" : "choose the mascot"}</span>
          {waitLeft !== null ? <span className="rv-turn-time num">{clock(waitLeft)}</span> : null}
        </button>
      ) : null}
      <Lightbox shown={shownPictures} onClose={() => setShownPictures(null)} onMove={(index) => setShownPictures((s) => (s ? { ...s, index } : s))} />
      <p className="vh" role="status" aria-live="polite">{announce}</p>
    </div>
  );
}
