"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const EXAMPLES = ["qontext.ai", "starnotch.app", "techeurope.io"];

export function UrlForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start(target: string) {
    if (!target.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/runs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: target }) });
      const body = (await res.json()) as { id?: string; error?: string };
      if (res.status === 409 && body.id) return router.push(`/run/${body.id}`);
      if (!res.ok || !body.id) throw new Error(body.error ?? "Could not start.");
      router.push(`/run/${body.id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        void start(url);
      }}
    >
      <div className="field">
        <label htmlFor="url">Company website</label>
        <div className="flex gap-2">
          <input id="url" className="input flex-1" inputMode="url" autoComplete="url" spellCheck={false} placeholder="qontext.ai"
            value={url} onChange={(e) => setUrl(e.target.value)} disabled={busy} />
          <button className="btn btn-primary" type="submit" disabled={busy || !url.trim()}>
            {busy ? <span className="spinner" aria-hidden /> : null}
            {busy ? "Starting" : "Build the brand"}
          </button>
        </div>
      </div>
      {error ? <p role="alert" style={{ color: "var(--crit)" }} className="text-[14px]">{error}</p> : null}
      <p className="text-[13px] faint">
        Try{" "}
        {EXAMPLES.map((ex, i) => (
          <span key={ex}>
            <button type="button" className="underline underline-offset-2 hover:opacity-80" onClick={() => { setUrl(ex); void start(ex); }} disabled={busy}>
              {ex}
            </button>
            {i < EXAMPLES.length - 1 ? ", " : ""}
          </span>
        ))}
      </p>
    </form>
  );
}
