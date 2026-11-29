"use client";
import { useState } from "react";
import { asksOwner, decidedOn, handoff } from "@/lib/check/decide.ts";
import type { Decision, OwnerAnswer } from "@/lib/check/decide.ts";
import type { Inspection } from "@/lib/check/fix.ts";
import type { CheckResult } from "@/lib/check/judge.ts";
import { claimSample, fixableSample } from "@/lib/check/samples.ts";
import type { Comment } from "@/lib/comments.ts";
import { postJson } from "@/lib/client-api.ts";

const tone = { "on-brand": "var(--ok)", fix: "var(--warn)", "needs a human": "var(--crit)" } as const;
const outcome = {
  "on-brand": { label: "On-brand", color: "var(--ok)" },
  fixed: { label: "Fixed automatically", color: "var(--ok)" },
  "needs a person": { label: "Needs a person", color: "var(--crit)" },
} as const;

/** Any agent's draft in, the brand's version out: checked, rewritten, checked again. */
export function Inspector({ host, name, fontLinks }: { host: string; name: string; fontLinks: string[] }) {
  const [draft, setDraft] = useState(() => claimSample(name));
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ at: number; draft: string; inspection: Inspection } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      const res = await postJson(`/api/brands/${host}/inspect`, { draft, fix: true });
      const body = (await res.json()) as Inspection & { error?: string };
      if (!res.ok) throw new Error(body.error ?? "The inspection did not go through.");
      setResult({ at: Date.now(), draft, inspection: body });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const r = result?.inspection;
  const waiting = r?.decision.outcome === "needs a person";
  return (
    <div className="flex flex-col gap-6">
      <div className="b-card p-4">
        <label htmlFor="draft" className="text-[13px] font-[600]">A draft from any agent, as HTML or plain text</label>
        <textarea id="draft" value={draft} onChange={(e) => setDraft(e.target.value)} disabled={busy} maxLength={20_000} rows={6} spellCheck={false}
          className="mono mt-2 w-full p-3 rounded-[var(--b-radius)] border b-line bg-transparent text-[13px] leading-[1.5]" style={{ color: "var(--b-text)" }} />
        <div className="flex flex-wrap items-center gap-3 mt-3">
          <button type="button" className="b-btn" disabled={busy || !draft.trim()} onClick={() => void run()}>
            {busy ? <span className="spinner" aria-hidden /> : null}
            {busy ? "Checking, fixing, checking again" : "Check and fix"}
          </button>
          <button type="button" className="text-[13px] b-muted underline underline-offset-2" disabled={busy} onClick={() => { setDraft(claimSample(name)); setResult(null); }}>Load an example with a claim</button>
          <button type="button" className="text-[13px] b-muted underline underline-offset-2" disabled={busy} onClick={() => { setDraft(fixableSample(name)); setResult(null); }}>Load an example the machine can fix</button>
          <span className="ml-auto text-[13px] b-muted">Same check agents get through MCP: check_output, fix_output</span>
        </div>
        {error ? <p role="alert" className="mt-3 text-[13px]" style={{ color: "var(--crit)" }}>{error}</p> : null}
      </div>

      {r && result ? <DecisionCard key={result.at} host={host} decision={r.decision} draft={decidedOn(r, result.draft)} /> : null}

      {r && result ? (
        <div className={`grid grid-cols-1 ${r.after ? "lg:grid-cols-2" : ""} gap-6 rise`}>
          <Side label="Before" check={r.before} draft={result.draft} fontLinks={fontLinks}>
            <ul className="flex flex-col gap-2 text-[13px]">
              {r.before.exact.findings.map((f) => <li key={f.message}><span className="b-muted">{f.area}</span> · {f.message}</li>)}
              {r.before.judgment?.findings.map((f) => <li key={f.issue}><span className="b-muted">{f.area}</span> · {f.issue}{f.settledBy === "person" ? <span className="b-muted"> · a person decides</span> : null}</li>)}
            </ul>
          </Side>
          {r.after && r.fixed ? (
            <Side label={waiting ? "Proposed fix" : "After"} check={r.after} waiting={waiting} draft={r.fixed.markup ?? r.fixed.text ?? ""} fontLinks={fontLinks}>
              <ul className="flex flex-col gap-2 text-[13px]">
                {r.changes.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </Side>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/**
 * The decision before the details: what happens to the draft and why. One the machine cannot settle goes to the owner's comments;
 * a claim only the company can settle goes with the owner's answer, so applying it makes either answer a rule.
 */
function DecisionCard({ host, decision, draft }: { host: string; decision: Decision; draft: string }) {
  // The hand-off being sent and the one sent: the owner's answer, or "plain" for one without.
  const [sending, setSending] = useState<OwnerAnswer | "plain" | null>(null);
  const [sent, setSent] = useState<OwnerAnswer | "plain" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const look = outcome[decision.outcome];

  async function send(answer?: OwnerAnswer) {
    setSending(answer ?? "plain");
    setError(null);
    try {
      const res = await postJson(`/api/brands/${host}/comments`, { action: "add", ...handoff(decision, draft, answer) });
      const body = (await res.json().catch(() => ({}))) as { comment?: Comment; error?: string };
      if (!res.ok || !body.comment) throw new Error(body.error ?? "The comment did not go through.");
      // The comment layer keeps its own list; this event lets it show the new comment without a reload.
      window.dispatchEvent(new CustomEvent<Comment>("inherit:comment", { detail: body.comment }));
      setSent(answer ?? "plain");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(null);
    }
  }

  const button = (answer: OwnerAnswer | undefined, label: string, outlined = false) => (
    <button type="button" className="b-btn" disabled={sending !== null} onClick={() => void send(answer)}
      style={outlined ? { background: "transparent", color: "var(--b-text)", border: "1px solid var(--b-line)" } : undefined}>
      {sending === (answer ?? "plain") ? <span className="spinner" aria-hidden /> : null}
      {sending === (answer ?? "plain") ? "Sending" : label}
    </button>
  );

  return (
    <div className="b-card p-4 flex flex-col gap-2 rise">
      <h3 className="text-[20px] font-[650]" style={{ color: look.color }}>{look.label}</h3>
      <p className="text-[15px] leading-[1.5] max-w-[65ch]">{decision.reason}</p>
      {decision.outcome === "needs a person" && sent ? (
        <p role="status" className="mt-2 text-[14px]">Sent to Comments{sent === "plain" ? "" : ` as ${sent}`}. Apply it there to make it a rule for every agent, or resolve it.</p>
      ) : null}
      {decision.outcome === "needs a person" && !sent ? (
        <div className="flex flex-wrap items-center gap-3 mt-2">
          {asksOwner(decision) ? (
            <>
              {button("not allowed", "Not allowed")}
              {button("allowed", "Allowed", true)}
              <span className="text-[13px] b-muted">Your answer goes to Comments with the reason and the draft; applying it there makes it a rule every agent follows.</span>
            </>
          ) : (
            <>
              {button(undefined, "Send to comments")}
              <span className="text-[13px] b-muted">The reason and the draft go to Comments, where applying them makes a rule every agent follows.</span>
            </>
          )}
        </div>
      ) : null}
      {error ? <p role="alert" className="text-[13px]" style={{ color: "var(--crit)" }}>{error}</p> : null}
    </div>
  );
}

function Side({ label, check, waiting = false, draft, fontLinks, children }: { label: string; check: CheckResult; waiting?: boolean; draft: string; fontLinks: string[]; children: React.ReactNode }) {
  const isMarkup = /<[a-z][\s\S]*>/i.test(draft);
  return (
    <div className="b-card p-4 flex flex-col gap-4 min-w-0">
      <div className="flex flex-wrap items-baseline gap-3">
        <p className="font-[650]">{label}</p>
        {/* A rewrite a person still decides on is only proposed, so its own verdict must not read as approval. */}
        {waiting ? <p className="text-[13px] font-[600] b-muted">waiting for a person</p> : (
          <p className="text-[13px] font-[600]" style={{ color: tone[check.verdict] }}>{check.verdict === "needs a human" ? "needs a person" : check.verdict}</p>
        )}
        <p className="ml-auto mono text-[12px] b-muted">exact {check.exact.score} · fit {check.judgment?.score ?? "–"}</p>
      </div>
      {isMarkup ? (
        <iframe title={`${label}: rendered draft`} sandbox="" srcDoc={frame(draft, fontLinks)} className="w-full h-[240px] rounded-[var(--b-radius)] border b-line bg-white" />
      ) : (
        <p className="whitespace-pre-wrap text-[15px] leading-[1.5]">{draft}</p>
      )}
      {children}
    </div>
  );
}

/** Rendered in a sandboxed frame without scripts; only the brand's own font sheets load. */
function frame(markup: string, fontLinks: string[]): string {
  const links = fontLinks.filter((l) => l.startsWith("https://fonts.googleapis.com/")).map((l) => `<link rel="stylesheet" href="${l.replace(/"/g, "&quot;")}">`).join("");
  return `<!doctype html><html><head><meta charset="utf-8">${links}<style>html,body{margin:0}body{padding:16px;font-family:system-ui,sans-serif}</style></head><body>${markup}</body></html>`;
}
