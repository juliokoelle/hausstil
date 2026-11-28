"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { linkKeyFor } from "@/lib/private-link.ts";
import { rememberLink } from "@/lib/public-build.ts";

type StartAnswer = { id?: string; host?: string; run?: string; showroom?: string; error?: string; exists?: boolean; busy?: boolean };

// Without a readable answer the build may be running already, so the dialog never says it failed.
const UNCONFIRMED = "The start could not be confirmed. Please try again in a few minutes.";

/** Before a public build: who it is for. The showroom that comes out is private to this person. */
export function BuildDialog({ url, open, onClose }: { url: string; open: boolean; onClose: () => void }) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existing, setExisting] = useState<string | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setError(null);
      setExisting(null);
      d.showModal();
    }
    if (!open && d.open) d.close();
  }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setExisting(null);
    try {
      const res = await fetch("/api/runs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, firstName, lastName, email }) });
      const body = (await res.json().catch(() => ({}))) as StartAnswer;
      if (res.ok && body.id) {
        // The server keeps only the key's hash: this browser holds the link, for the run page and the showroom.
        // rememberLink never throws, so the run page opens even when storage is off or full.
        if (body.showroom && body.host) {
          rememberLink([linkKeyFor.run(body.id), linkKeyFor.brand(body.host)], new URL(body.showroom, window.location.origin).toString());
        }
        router.push(body.run ?? `/run/${body.id}`);
        return;
      }
      if (body.exists && body.showroom) setExisting(body.showroom);
      setError(body.error ?? (res.ok ? UNCONFIRMED : "The build could not start."));
    } catch {
      setError(UNCONFIRMED);
    }
    setBusy(false);
  }

  return (
    <dialog ref={ref} className="dialog" onClose={onClose} aria-labelledby="build-title">
      <form onSubmit={(e) => void submit(e)} className="p-6 flex flex-col gap-4">
        <div>
          <h2 id="build-title" className="text-[19px] font-[650] tracking-[-0.01em]">Your private showroom</h2>
          <p className="text-[14px] muted mt-1 leading-[1.5]">
            inherit builds the brand for <span className="font-[600] text-[var(--ink-1)]">{url}</span> in about eight minutes. The showroom is yours: only your link opens it, and only you can change it.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="field">
            <label htmlFor="build-first">First name</label>
            <input id="build-first" className="input text-[15px] min-h-[44px]" autoComplete="given-name" required maxLength={60} value={firstName} onChange={(e) => setFirstName(e.target.value)} disabled={busy} autoFocus />
          </div>
          <div className="field">
            <label htmlFor="build-last">Last name</label>
            <input id="build-last" className="input text-[15px] min-h-[44px]" autoComplete="family-name" required maxLength={60} value={lastName} onChange={(e) => setLastName(e.target.value)} disabled={busy} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="build-email">Email</label>
          <input id="build-email" type="email" className="input text-[15px] min-h-[44px]" autoComplete="email" required maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} />
        </div>
        <p className="text-[12px] faint leading-[1.5]">We use your name and email only to know whose showroom this is. Nothing is sent to you yet: keep the link you get on the next page.</p>
        {error ? (
          <p role="alert" className="text-[13px]" style={{ color: "var(--crit)" }}>
            {error}
            {existing ? <> <a className="underline underline-offset-2" href={existing}>Open it</a></> : null}
          </p>
        ) : null}
        <div className="flex gap-2 justify-end">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={busy || !firstName.trim() || !lastName.trim() || !email.trim()}>
            {busy ? <span className="spinner" aria-hidden /> : null}
            {busy ? "Starting" : "Build my showroom"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
