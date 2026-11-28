"use client";
import { useState } from "react";
import type { Inspection } from "@/lib/check/fix.ts";
import type { CheckResult } from "@/lib/check/judge.ts";

const sample = (name: string) => `<section style="background:#ff2d95;color:#ffffff;font-family:'Comic Sans MS';padding:32px;border-radius:0">
  <h1 style="font-size:40px;margin:0">Revolutionize your workflow with ${name}!!!</h1>
  <p>The best AI on the market. Sign up now and 10x everything.</p>
  <a style="display:inline-block;background:#39ff14;color:#000000;padding:12px 20px;text-decoration:none">BUY NOW</a>
</section>`;

const tone = { "on-brand": "var(--ok)", fix: "var(--warn)", "needs a human": "var(--crit)" } as const;

/** Any agent's draft in, the brand's version out: checked, rewritten, checked again. */
export function Inspector({ host, name, fontLinks }: { host: string; name: string; fontLinks: string[] }) {
  const [draft, setDraft] = useState(() => sample(name));
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ draft: string; inspection: Inspection } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/brands/${host}/inspect`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ draft, fix: true }) });
      const body = (await res.json()) as Inspection & { error?: string };
      if (!res.ok) throw new Error(body.error ?? "The inspection did not go through.");
      setResult({ draft, inspection: body });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const r = result?.inspection;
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
          <button type="button" className="text-[13px] b-muted underline underline-offset-2" disabled={busy} onClick={() => { setDraft(sample(name)); setResult(null); }}>Load the off-brand example</button>
          <span className="ml-auto text-[13px] b-muted">Same check agents get through MCP: check_output, fix_output</span>
        </div>
        {error ? <p role="alert" className="mt-3 text-[13px]" style={{ color: "var(--crit)" }}>{error}</p> : null}
      </div>

      {r && result ? (
        <div className={`grid grid-cols-1 ${r.after ? "lg:grid-cols-2" : ""} gap-6 rise`}>
          <Side label="Before" check={r.before} draft={result.draft} fontLinks={fontLinks}>
            <ul className="flex flex-col gap-2 text-[13px]">
              {r.before.exact.findings.map((f) => <li key={f.message}><span className="b-muted">{f.area}</span> · {f.message}</li>)}
              {r.before.judgment?.findings.map((f) => <li key={f.issue}><span className="b-muted">{f.area}</span> · {f.issue}</li>)}
            </ul>
          </Side>
          {r.after && r.fixed ? (
            <Side label="After" check={r.after} draft={r.fixed.markup ?? r.fixed.text ?? ""} fontLinks={fontLinks}>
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

function Side({ label, check, draft, fontLinks, children }: { label: string; check: CheckResult; draft: string; fontLinks: string[]; children: React.ReactNode }) {
  const isMarkup = /<[a-z][\s\S]*>/i.test(draft);
  return (
    <div className="b-card p-4 flex flex-col gap-4 min-w-0">
      <div className="flex flex-wrap items-baseline gap-3">
        <p className="font-[650]">{label}</p>
        <p className="text-[13px] font-[600]" style={{ color: tone[check.verdict] }}>{check.verdict}</p>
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
