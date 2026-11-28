"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { postJson } from "@/lib/client-api.ts";
import { BuildDialog } from "./BuildDialog.tsx";

const EXAMPLES = ["qontext.ai", "starnotch.app", "techeurope.io"];

/** The admin starts demo brands directly; everyone else says who the private showroom is for first. */
export function UrlForm({ admin = false, initialUrl = "" }: { admin?: boolean; initialUrl?: string }) {
  const router = useRouter();
  const [url, setUrl] = useState(initialUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // A visitor sent here with a url goes straight to the dialog; for the admin it is only filled in, never started.
  const [asking, setAsking] = useState<string | null>(!admin && initialUrl ? initialUrl : null);

  async function start(target: string) {
    if (!target.trim()) return;
    if (!admin) {
      setAsking(target.trim());
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await postJson("/api/runs", { url: target });
      const body = (await res.json()) as { id?: string; error?: string };
      if (!res.ok || !body.id) throw new Error(body.error ?? "Could not start.");
      router.push(`/run/${body.id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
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
      {/* The examples are built already: the admin rebuilds them, a visitor opens them (a public build of one would only end in 409). */}
      <p className="text-[13px] faint">
        {admin ? "Try" : "See"}{" "}
        {EXAMPLES.map((ex, i) => (
          <span key={ex}>
            {admin ? (
              <button type="button" className="underline underline-offset-2 hover:opacity-80" onClick={() => { setUrl(ex); void start(ex); }} disabled={busy}>
                {ex}
              </button>
            ) : (
              <Link href={`/b/${ex}`} className="underline underline-offset-2 hover:opacity-80">{ex}</Link>
            )}
            {i < EXAMPLES.length - 1 ? ", " : ""}
          </span>
        ))}
      </p>
    </form>
    {/* Outside the form above: a form inside a form breaks submitting either. */}
    <BuildDialog url={asking ?? ""} open={asking !== null} onClose={() => setAsking(null)} />
    </>
  );
}
