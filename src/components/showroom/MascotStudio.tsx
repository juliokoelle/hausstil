"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Candidate } from "@/lib/mascot-studio.ts";
import { postJson } from "@/lib/client-api.ts";

type Busy = { kind: "ideas" | "refine" | "use"; count: number } | null;

/** Every character tried for this brand. Switch, refine one with a note, or ask for new ideas, until it is right. */
export function MascotStudio({ host, version, initial, current }: { host: string; version: string; initial: Candidate[]; current: string | null }) {
  const router = useRouter();
  const [candidates, setCandidates] = useState(initial);
  const [now, setNow] = useState(current);
  const [selected, setSelected] = useState<string | null>(initial.find((c) => c.file === current)?.id ?? null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);
  const file = (p: string) => `/api/brands/${host}/file?path=${encodeURIComponent(p)}&v=${version}`;
  const pick = candidates.find((c) => c.id === selected);

  async function act(action: "ideas" | "refine" | "use") {
    setBusy({ kind: action, count: action === "ideas" ? 3 : action === "refine" ? 1 : 0 });
    setError(null);
    try {
      const res = await postJson(`/api/brands/${host}/mascot`, { action, id: selected, note: note.trim() || undefined });
      const body = (await res.json()) as { candidates?: Candidate[]; current?: string | null; error?: string };
      if (!res.ok || !body.candidates) throw new Error(body.error ?? "The studio did not answer.");
      const added = body.candidates.filter((c) => !candidates.some((o) => o.id === c.id));
      setCandidates(body.candidates);
      if (action === "use") {
        setNow(body.current ?? now);
        router.refresh();
      } else {
        if (added[0]?.file) setSelected(added[0].id);
        if (action === "refine") setNote("");
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  // Newest first: the last round is what a person is looking at.
  const shown = [...candidates].sort((a, b) => b.round - a.round);
  return (
    <div className="mt-12">
      <div className="flex flex-wrap items-baseline gap-3 mb-4">
        <p className="font-[600]">Studio</p>
        <p className="ml-auto text-[13px] b-muted">Switch, refine with a note, or ask for new ideas. Nothing is lost.</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {busy && busy.count
          ? Array.from({ length: busy.count }).map((_, i) => (
              <div key={`busy-${i}`} className="b-card p-2">
                <div className="skeleton aspect-square" />
                <p className="text-[12px] b-muted mt-2 px-1">Rendering, about 15 seconds</p>
              </div>
            ))
          : null}
        {shown.map((c) => {
          const isNow = c.file === now;
          const isSel = c.id === selected;
          return (
            <button
              key={c.id}
              type="button"
              disabled={!c.file}
              onClick={() => setSelected(c.id)}
              aria-pressed={isSel}
              className="studio-tile b-card p-2 text-left"
              style={{ borderColor: isSel ? "var(--b-text)" : undefined }}
            >
              {c.file ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={file(c.file)} alt={c.name} className="w-full aspect-square object-contain" loading="lazy" />
              ) : (
                <div className="aspect-square grid place-items-center text-[12px] b-muted">Could not be rendered</div>
              )}
              <span className="flex items-baseline gap-2 mt-2 px-1">
                <span className="text-[13px] font-[600] truncate">{c.name}</span>
                {isNow ? <span className="text-[12px] ml-auto shrink-0" style={{ color: "var(--ok)" }}>current</span> : null}
              </span>
              <span className="block text-[12px] b-muted px-1 pb-1 truncate" title={c.note}>
                {c.from ? `Refined: ${c.note}` : c.note ? `Idea: ${c.note}` : `Idea, round ${c.round}`}
              </span>
            </button>
          );
        })}
      </div>

      <div className="b-card p-4 mt-4 flex flex-col gap-3">
        <label htmlFor="studio-note" className="text-[13px] font-[600]">
          {pick ? `Note for ${pick.name}, or for new ideas` : "Direction for new ideas (optional)"}
        </label>
        <input id="studio-note" value={note} onChange={(e) => setNote(e.target.value)} disabled={busy !== null} maxLength={300}
          placeholder="e.g. rounder, chrome instead of glass, happy eyes, more like a folder"
          className="min-h-[44px] px-3 rounded-[var(--b-radius)] border b-line bg-transparent text-[15px]" style={{ color: "var(--b-text)" }} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="b-btn" disabled={busy !== null || !pick?.raw || !note.trim()} onClick={() => void act("refine")}>
            {busy?.kind === "refine" ? <span className="spinner" aria-hidden /> : null}
            Refine {pick?.name ?? "selected"}
          </button>
          <button type="button" className="b-btn" disabled={busy !== null || !pick?.file || pick.file === now} onClick={() => void act("use")}>
            {busy?.kind === "use" ? <span className="spinner" aria-hidden /> : null}
            Use {pick?.name ?? "selected"} as the mascot
          </button>
          <button type="button" className="b-btn" style={{ background: "transparent", color: "var(--b-text)", border: "1px solid var(--b-line)" }} disabled={busy !== null} onClick={() => void act("ideas")}>
            {busy?.kind === "ideas" ? <span className="spinner" aria-hidden /> : null}
            Three new ideas
          </button>
        </div>
        {pick?.file && pick.file !== now ? (
          <p className="text-[13px] b-muted">The six expressions above belong to the mascot in use. Use {pick.name} as the mascot and the guideline draws {pick.name}&apos;s six, with the concept rewritten around it.</p>
        ) : null}
        {error ? <p role="alert" className="text-[13px]" style={{ color: "var(--crit)" }}>{error}</p> : null}
      </div>
    </div>
  );
}
