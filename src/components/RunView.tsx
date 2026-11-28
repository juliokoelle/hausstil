"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Question, RunEvent, Stage } from "@/lib/pipeline.ts";
import { TasteCard } from "./TasteCard.tsx";
import { postJson } from "@/lib/client-api.ts";
import { PrivateLink } from "./PrivateLink.tsx";
import { linkKeyFor } from "@/lib/private-link.ts";

type Answered = Extract<RunEvent, { type: "answered" }>;

async function sendAnswer(runId: string, questionId: string, optionId: string, comment?: string): Promise<string | null> {
  const res = await postJson(`/api/runs/${runId}/answer`, { questionId, optionId, comment });
  return res.ok ? null : (((await res.json()) as { error?: string }).error ?? "Could not send the choice.");
}

/** Four A/B choices in the brand. Pointing is enough; every choice becomes a rule. */
function TasteChoice({ runId, asked, answers, done }: { runId: string; asked: Question[]; answers: Record<string, Answered>; done: boolean }) {
  const [sending, setSending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const current = asked.find((q) => !answers[q.id]);

  async function choose(q: Question, optionId: string) {
    setSending(`${q.id}:${optionId}`);
    setError(null);
    const failed = await sendAnswer(runId, q.id, optionId);
    if (failed) setError(failed);
    setSending(null);
  }

  const picks = asked.map((q) => {
    const a = answers[q.id];
    const o = q.options.find((x) => x.id === a?.optionId);
    return { id: q.id, label: o?.name ?? (a ? "skipped" : null) };
  });

  return (
    <div className="card p-5 rise">
      <div className="flex flex-wrap items-baseline gap-3">
        <h2 className="text-[17px] font-[650]">{current && !done ? current.title : "Your taste"}</h2>
        <span className="ml-auto text-[13px] muted">
          {current && !done && current.step ? <span className="num">{current.step.index} of {current.step.total} · </span> : null}
          Every choice becomes a rule
        </span>
      </div>
      {current && !done ? (
        <div key={current.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 rise">
          {current.options.map((o) => (
            <button
              key={o.id}
              type="button"
              className="taste-option text-left"
              disabled={sending !== null}
              onClick={() => void choose(current, o.id)}
              aria-label={`Choose ${o.name}: ${o.why}`}
            >
              {o.preview ? <TasteCard p={o.preview} label={o.name} /> : null}
              <span className="flex items-center gap-2 mt-3">
                <span className="font-[650]">{o.name}</span>
                {sending === `${current.id}:${o.id}` ? <span className="spinner" aria-hidden /> : null}
              </span>
              <span className="block text-[13px] muted mt-1">{o.why}</span>
            </button>
          ))}
        </div>
      ) : null}
      {picks.some((p) => p.label) ? (
        <p className="mt-4 text-[13px] muted">
          {picks.filter((p) => p.label).map((p, i) => (
            <span key={p.id}>{i ? " · " : ""}<span className={p.label === "skipped" ? "faint" : "font-[600] text-[var(--ink-1)]"}>{p.label}</span></span>
          ))}
        </p>
      ) : null}
      {error ? <p role="alert" className="text-[13px] mt-2" style={{ color: "var(--crit)" }}>{error}</p> : null}
    </div>
  );
}

/** The person stays in the loop: three directions with reasons, one choice, an optional note. */
function MascotChoice({ runId, host, question, answered, final }: { runId: string; host: string; question: Question; answered?: Answered; final: string | null }) {
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileUrl = (p: string) => `/api/brands/${host}/file?path=${encodeURIComponent(p)}`;

  async function choose(optionId: string) {
    setSending(optionId);
    setError(null);
    const failed = await sendAnswer(runId, question.id, optionId, comment.trim() || undefined);
    if (failed) {
      setError(failed);
      setSending(null);
    }
  }

  return (
    <div className="card p-5 rise">
      <div className="flex items-baseline gap-3">
        <h2 className="text-[17px] font-[650]">{question.title}</h2>
        {answered ? <span className="ml-auto text-[13px] muted">{answered.auto ? "Picked automatically" : "Chosen"}{answered.comment ? ", with your note" : ""}</span> : <span className="ml-auto text-[13px] muted">The pictures keep drawing while you decide</span>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        {question.options.map((o) => {
          const isChosen = answered?.optionId === o.id;
          return (
            <div key={o.id} className={`flex flex-col rounded-[var(--r-sm)] border p-3 ${isChosen ? "border-[var(--ink-1)]" : "border-[var(--line-1)]"} ${answered && !isChosen ? "opacity-50" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {o.file ? <img src={fileUrl(o.file)} alt={o.name} className={`w-full aspect-square object-contain rounded-[var(--r-xs)] ${o.file.endsWith(".svg") ? "bg-white" : ""}`} /> : <div className="aspect-square grid place-items-center text-[13px] faint">Could not be rendered</div>}
              <p className="font-[650] mt-3">{o.name}</p>
              <p className="text-[13px] mt-1">{o.concept}</p>
              <p className="text-[13px] muted mt-2 flex-1">{o.why}</p>
              {!answered ? (
                <button type="button" className="btn btn-primary mt-3" disabled={!o.file || sending !== null} onClick={() => void choose(o.id)}>
                  {sending === o.id ? <span className="spinner" aria-hidden /> : null}
                  Choose {o.name}
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
      {!answered ? (
        <div className="field mt-4">
          <label htmlFor="mascot-note">Note for the drawing (optional)</label>
          <input id="mascot-note" className="input text-[15px] min-h-[44px]" placeholder="Shape, details or color, e.g. rounder, no padlock, green screen" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={300} />
        </div>
      ) : null}
      {error ? <p role="alert" className="text-[13px] mt-2" style={{ color: "var(--crit)" }}>{error}</p> : null}
      {answered && final ? (
        <div className="mt-4 flex items-center gap-4 hair pt-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={fileUrl(final)} alt="The mascot in the brand" className={`w-24 h-24 object-contain rounded-[var(--r-xs)] ${final.endsWith(".svg") ? "bg-white" : ""}`} />
          <p className="text-[13px] muted">{answered.comment ? "Refined with your note. More changes in the studio on the brand page." : "Chosen. More ideas and changes in the studio on the brand page."}</p>
        </div>
      ) : null}
    </div>
  );
}

const STAGES: { id: Stage; label: string; doing: string }[] = [
  { id: "look", label: "Look at the site", doing: "A browser opens the page and measures it" },
  { id: "read", label: "Read inside and outside", doing: "Own pages, press, competitors, reviews" },
  { id: "brand", label: "Understand the brand", doing: "Colors, type, motion, voice, rules, audit" },
  { id: "company", label: "Understand the company", doing: "Products, pricing, customers, positioning" },
  { id: "taste", label: "Calibrate the taste", doing: "Four A/B choices in your brand" },
  { id: "plan", label: "Plan the pictures", doing: "Three mascot ideas and pictures of the company" },
  { id: "choose", label: "Choose the mascot", doing: "You pick one of three, with a note if you like" },
  { id: "draw", label: "Draw in the brand", doing: "F13 draws the pictures, Gemini renders the characters" },
  { id: "guide", label: "Write the guideline", doing: "Brand core, color jobs, type, voice, mascot concept and states" },
];

type State = {
  status: Record<Stage, { state: "waiting" | "running" | "done"; ms?: number }>;
  look?: Extract<RunEvent, { type: "look" }>;
  read?: Extract<RunEvent, { type: "read" }>;
  brand?: Extract<RunEvent, { type: "brand" }>;
  company?: Extract<RunEvent, { type: "company" }>;
  plan?: Extract<RunEvent, { type: "plan" }>;
  question?: Extract<RunEvent, { type: "question" }>;
  answered?: Answered;
  tasteAsked: Question[];
  tasteAnswers: Record<string, Answered>;
  visuals: Extract<RunEvent, { type: "visual" }>[];
  done?: Extract<RunEvent, { type: "done" }>;
  error?: string;
};

const initial = (): State => ({
  status: Object.fromEntries(STAGES.map((s) => [s.id, { state: "waiting" }])) as State["status"],
  visuals: [],
  tasteAsked: [],
  tasteAnswers: {},
});

function reduce(s: State, e: RunEvent): State {
  switch (e.type) {
    case "stage":
      return { ...s, status: { ...s.status, [e.stage]: { state: e.status === "start" ? "running" : "done", ms: e.ms } } };
    case "visual":
      return { ...s, visuals: [...s.visuals, e] };
    case "error":
      return { ...s, error: e.message };
    case "question":
      return e.question.kind === "taste" ? { ...s, tasteAsked: [...s.tasteAsked.filter((q) => q.id !== e.question.id), e.question] } : { ...s, question: e };
    case "answered":
      return e.questionId.startsWith("taste-") ? { ...s, tasteAnswers: { ...s.tasteAnswers, [e.questionId]: e } } : { ...s, answered: e };
    default:
      return { ...s, [e.type]: e };
  }
}

export function RunView({ id, startedAt }: { id: string; startedAt?: number }) {
  const router = useRouter();
  const [state, setState] = useState<State>(initial);
  // The run's own start, so a reload keeps counting from where it was.
  const [started] = useState(() => startedAt ?? Date.now());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const source = new EventSource(`/api/runs/${id}/events`);
    // Every connect replays the whole run, so a reconnect (a proxy may cut a long stream) starts clean.
    source.onopen = () => setState(initial());
    source.onmessage = (m) => {
      const e = JSON.parse(m.data) as RunEvent;
      setState((s) => reduce(s, e));
      if (e.type === "done" || e.type === "error") source.close();
    };
    // The browser reconnects by itself; only a closed source is final (the run is gone, e.g. after a restart).
    source.onerror = () => {
      if (source.readyState !== EventSource.CLOSED) return;
      setState((s) => (s.done || s.error ? s : { ...s, error: "The connection to this build was lost. Start it again if it does not come back." }));
    };
    return () => source.close();
  }, [id]);

  useEffect(() => {
    if (state.done || state.error) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [state.done, state.error]);

  useEffect(() => {
    if (!state.done) return;
    const t = setTimeout(() => router.push(`/b/${state.done!.host}`), 2500);
    return () => clearTimeout(t);
  }, [state.done, router]);

  const host = state.look?.host;
  const fileUrl = (p: string) => `/api/brands/${host}/file?path=${encodeURIComponent(p)}`;
  const elapsed = Math.round(((state.done ? started + state.done.ms : now) - started) / 1000);
  const pictures = useMemo(() => state.visuals.filter((v) => v.file && v.kind !== "mascot"), [state.visuals]);
  const mascot = state.visuals.find((v) => v.kind === "mascot" && v.file);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-10">
      <aside>
        <p className="mono text-[12px] faint num" suppressHydrationWarning>{elapsed}s</p>
        <h1 className="text-[22px] font-[650] mt-1">{state.brand?.name ?? host ?? "Starting"}</h1>
        <ol className="mt-6 flex flex-col">
          {STAGES.map((s, i) => {
            const st = state.status[s.id];
            return (
              <li key={s.id} className="flex gap-3 py-3 hair first:border-t-0">
                <span className="w-5 pt-[3px] flex justify-center" aria-hidden>
                  {st.state === "running" ? <span className="spinner" /> : st.state === "done" ? <span style={{ color: "var(--ok)" }}>✓</span> : <span className="mono text-[12px] faint">{i + 1}</span>}
                </span>
                <span className="flex-1">
                  <span className={`block text-[14px] font-[600] ${st.state === "waiting" ? "faint" : ""}`}>{s.label}</span>
                  <span className="block text-[13px] muted">{s.doing}</span>
                </span>
                {st.ms !== undefined ? <span className="mono text-[12px] faint pt-[2px]">{(st.ms / 1000).toFixed(0)}s</span> : null}
              </li>
            );
          })}
        </ol>
        <PrivateLink storageKey={linkKeyFor.run(id)} />
        {state.error ? (
          <div role="alert" className="mt-6 card p-4">
            <p className="font-[600]" style={{ color: "var(--crit)" }}>Something went wrong</p>
            <p className="text-[13px] muted mt-1">{state.error}</p>
            <a className="btn btn-ghost mt-3" href="/start">Try again</a>
          </div>
        ) : null}
        {state.done ? (
          <a className="btn btn-primary mt-6 w-full rise" href={`/b/${state.done.host}`}>Open the brand</a>
        ) : null}
      </aside>

      <section className="flex flex-col gap-8 min-w-0">
        {!state.look ? <div className="skeleton aspect-[16/10] w-full" /> : (
          <figure className="card overflow-hidden rise">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={fileUrl("screenshot.png")} alt={`Screenshot of ${host}`} className="w-full block" />
            <figcaption className="flex flex-wrap items-center gap-3 px-4 py-3 text-[13px] muted">
              <span>Measured</span>
              <span className="flex gap-1" aria-label="Measured colors">
                {state.look.colors.map((c, i) => <span key={`${c}-${i}`} title={c} className="w-4 h-4 rounded-full border border-[var(--line-1)]" style={{ background: c }} />)}
              </span>
              <span>{state.look.fonts.slice(0, 3).join(", ")}</span>
            </figcaption>
          </figure>
        )}

        {state.read ? (
          <div className="rise text-[13px] muted">
            Read <span className="num font-[600] text-[var(--ink-1)]">{state.read.pages.length}</span> pages of the site and{" "}
            <span className="num font-[600] text-[var(--ink-1)]">{state.read.outside.length}</span> outside sources
            {state.read.inside?.length ? <>, plus <span className="num font-[600] text-[var(--ink-1)]">{state.read.inside.length}</span> of the company&apos;s own files, which win over the site</> : null}
            {state.read.outside.length ? <>: {state.read.outside.slice(0, 4).map((o) => o.title).join(" · ")}</> : null}
          </div>
        ) : null}

        {state.brand ? (
          <div className="rise">
            <p className="text-[17px] max-w-[60ch]">{state.brand.oneLine}</p>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {state.brand.colors.map((c, i) => (
                <div key={`${c.hex}-${c.role}-${i}`} className="card overflow-hidden rise" style={{ animationDelay: `${i * 60}ms` }}>
                  <div className="h-16" style={{ background: c.hex }} />
                  <div className="px-3 py-2">
                    <div className="text-[13px] font-[600]">{c.name}</div>
                    <div className="mono text-[12px] faint">{c.hex} · {c.role}</div>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[13px] muted">{state.brand.fonts.join(", ")} · {state.brand.traits.join(", ").toLowerCase()} · {state.brand.rules} rules · {state.brand.audit} audit findings</p>
          </div>
        ) : null}

        {state.company ? (
          <div className="rise card p-5">
            <p className="text-[13px] faint">What they do</p>
            <p className="mt-1 max-w-[65ch]">{state.company.whatTheyDo}</p>
            <p className="mt-3 text-[13px] muted num">
              {state.company.products} products · {state.company.customers} named customers · {state.company.competitors} competitors · {state.company.openQuestions} open questions
            </p>
          </div>
        ) : null}

        {state.tasteAsked.length ? (
          <TasteChoice runId={id} asked={state.tasteAsked} answers={state.tasteAnswers} done={state.status.taste.state === "done"} />
        ) : null}

        {state.plan && state.plan.mascots.length && !state.question ? (
          <div className="rise">
            <p className="text-[13px] faint">Drawing three mascot ideas</p>
            <p className="mt-1 muted">{state.plan.mascots.join(", ")}</p>
          </div>
        ) : null}

        {state.question ? (
          <MascotChoice runId={id} host={host!} question={state.question.question} answered={state.answered} final={mascot?.file ?? null} />
        ) : null}

        {state.plan ? (
          <div>
            <p className="text-[13px] faint mb-3">Pictures of the company</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {pictures.map((v) => (
                <figure key={v.id} className="card overflow-hidden rise">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={fileUrl(v.file!)} alt={v.title} className="w-full aspect-[4/3] object-contain bg-white" />
                  <figcaption className="px-3 py-2 text-[12px] muted truncate">{v.title}</figcaption>
                </figure>
              ))}
              {Array.from({ length: Math.max(0, state.plan.pictures.length - pictures.length) }).map((_, i) => (
                <div key={`s${i}`} className="skeleton aspect-[4/3]" />
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
