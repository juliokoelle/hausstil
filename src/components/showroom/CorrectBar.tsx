"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const EXAMPLES = ["Warmer", "Bolder accent", "Never use pure black"];

/** Correct the brand in plain words. The page re-renders in the new version, pictures included. */
export function CorrectBar({ host, version }: { host: string; version: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ version: string; summary: string; rules: string[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function send(instruction: string) {
    if (!instruction.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/brands/${host}/corrections`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ instruction }) });
      const body = (await res.json()) as { version?: string; summary?: string; rules?: string[]; error?: string };
      if (!res.ok || !body.version) throw new Error(body.error ?? "The correction did not go through.");
      setResult({ version: body.version, summary: body.summary ?? "", rules: body.rules ?? [] });
      setText("");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="b-card p-4">
      <form className="flex flex-col sm:flex-row gap-2" onSubmit={(e) => { e.preventDefault(); void send(text); }}>
        <label htmlFor="correct" className="sr-only">Correct the brand</label>
        <input id="correct" value={text} onChange={(e) => setText(e.target.value)} disabled={busy} maxLength={400}
          placeholder={`Correct the brand in plain words, e.g. "warmer"`}
          className="flex-1 min-h-[44px] px-3 rounded-[var(--b-radius)] border b-line bg-transparent text-[15px]" style={{ color: "var(--b-text)" }} />
        <button type="submit" className="b-btn justify-center" disabled={busy || !text.trim()}>
          {busy ? <span className="spinner" aria-hidden /> : null}
          {busy ? "Applying" : "Apply"}
        </button>
      </form>
      <div className="flex flex-wrap items-center gap-3 mt-3 text-[13px] b-muted">
        <span>Try</span>
        {EXAMPLES.map((ex) => (
          <button key={ex} type="button" className="underline underline-offset-2" disabled={busy} onClick={() => void send(ex)}>{ex}</button>
        ))}
        <span className="ml-auto mono text-[12px]">v{version}</span>
      </div>
      {result ? (
        <div className="mt-3 text-[13px] rise" role="status">
          <p><span className="font-[600]">Now v{result.version}.</span> {result.summary}</p>
          {result.rules.map((r) => <p key={r} className="b-muted mt-1">New rule: {r}</p>)}
        </div>
      ) : null}
      {error ? <p role="alert" className="mt-3 text-[13px]" style={{ color: "var(--crit)" }}>{error}</p> : null}
    </div>
  );
}
