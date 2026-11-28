"use client";
import { useState } from "react";

export function AccessForm({ next }: { next: string }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/access", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
    if (res.ok) {
      window.location.href = next;
      return;
    }
    setError(((await res.json().catch(() => ({}))) as { error?: string }).error ?? "That did not work.");
    setBusy(false);
  }
  return (
    <form onSubmit={(e) => void submit(e)} className="mt-8 flex flex-col gap-3">
      <div className="field">
        <label htmlFor="code">Code</label>
        <input id="code" type="password" autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} className="input" value={code} onChange={(e) => setCode(e.target.value)} disabled={busy} />
      </div>
      <button type="submit" className="btn btn-primary" disabled={busy || !code.trim()}>
        {busy ? <span className="spinner" aria-hidden /> : null}
        Continue
      </button>
      {error ? <p role="alert" className="text-[13px]" style={{ color: "var(--crit)" }}>{error}</p> : null}
    </form>
  );
}
