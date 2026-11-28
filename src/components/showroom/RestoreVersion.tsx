"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

/** One click back to an earlier version. It returns as a new version, so it can be undone the same way. */
export function RestoreVersion({ host, version }: { host: string; version: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function restore() {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/brands/${host}/versions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version }) });
    if (res.ok) router.refresh();
    else setError(((await res.json()) as { error?: string }).error ?? "Could not restore.");
    setBusy(false);
  }
  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" className="text-[13px] underline underline-offset-2 b-muted min-h-[32px]" disabled={busy} onClick={() => void restore()}>
        {busy ? "Restoring" : "Restore"}
      </button>
      {error ? <span role="alert" className="text-[12px]" style={{ color: "var(--crit)" }}>{error}</span> : null}
    </span>
  );
}
