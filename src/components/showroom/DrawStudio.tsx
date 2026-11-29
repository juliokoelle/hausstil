"use client";
import { useState } from "react";
import type { DrawSuggestion } from "@/lib/draw-request.ts";
import { postJson } from "@/lib/client-api.ts";

// Both versions as data URLs, made once: the timer re-renders the studio ten times a second while F13 draws.
type Drawing = { id: number; words: string; ms: number; brand: string; raw: string; paper?: string };

// Shown as an image, never inline: whatever is inside the SVG cannot run or reach the page.
const asImage = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
// The painted drawing's own paper: F13's background rect, or the one paintInBrand adds to an illustration.
const paperOf = (svg: string) => svg.match(/<rect\b[^>]*(?:data-role="background"|width="100%")[^>]*>/)?.[0].match(/\bfill="(#[0-9a-fA-F]{6})"/)?.[1];
const fileName = (host: string, words: string, raw: boolean) =>
  `${host.replace(/\./g, "-")}-${words.toLowerCase().replace(/[^a-z0-9]+/g, "-").split("-").filter(Boolean).slice(0, 6).join("-")}${raw ? "-f13" : ""}.svg`;

/** Anyone in the showroom asks F13 for a picture of the company and gets it back in the brand. */
export function DrawStudio({ host, name, native, suggestions }: { host: string; name: string; native: "light" | "dark"; suggestions: DrawSuggestion[] }) {
  const [words, setWords] = useState("");
  const [busy, setBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [drawings, setDrawings] = useState<Drawing[]>([]);
  const [shownId, setShownId] = useState<number | null>(null);
  const [view, setView] = useState<"brand" | "raw">("brand");
  const [error, setError] = useState<string | null>(null);
  const shown = drawings.find((d) => d.id === shownId) ?? drawings[0];

  async function drawIt(text: string) {
    const request = text.trim();
    if (!request || busy) return;
    setWords(request);
    setBusy(true);
    setError(null);
    const started = Date.now();
    const tick = setInterval(() => setElapsed(Date.now() - started), 100);
    try {
      const res = await postJson(`/api/brands/${host}/draw`, { request });
      const body = (await res.json().catch(() => ({}))) as { svg?: string; raw?: string; ms?: number; error?: string };
      if (!res.ok || !body.svg || !body.raw) throw new Error(body.error ?? `F13 did not answer (${res.status}).`);
      const drawing = { id: started, words: request, ms: body.ms ?? Date.now() - started, brand: asImage(body.svg), raw: asImage(body.raw), paper: paperOf(body.svg) };
      setDrawings((all) => [drawing, ...all]);
      setShownId(drawing.id);
      setView("brand");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      clearInterval(tick);
      setBusy(false);
      setElapsed(0);
    }
  }

  const src = shown ? (view === "brand" ? shown.brand : shown.raw) : "";
  // A letterboxed drawing sits on its own paper, so no bars show in either mode; without one, on the background of
  // the brand's own mode, which it is painted in. F13 drew on white.
  const plate = view === "raw" ? "#ffffff" : (shown?.paper ?? `var(--b${native === "dark" ? "d" : "l"}-bg)`);
  const seconds = (ms: number) => (ms / 1000).toFixed(1);

  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
        <p className="font-[600]">Draw it in {name}</p>
        <p className="text-[13px] b-muted">F13 draws from the company&apos;s facts, inherit paints it in the brand.</p>
      </div>

      <form className="b-card p-4 flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); void drawIt(words); }}>
        <label htmlFor="draw-words" className="text-[13px] font-[600]">What should F13 draw?</label>
        <textarea id="draw-words" value={words} onChange={(e) => setWords(e.target.value)} disabled={busy} maxLength={300} rows={2}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void drawIt(words);
            }
          }}
          placeholder={`e.g. Explain how ${name} works with a labelled diagram`}
          className="w-full px-3 py-2 rounded-[var(--b-radius)] border b-line bg-transparent text-[15px] leading-[1.45] resize-y" style={{ color: "var(--b-text)" }} />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Suggestions">
          {suggestions.map((s) => (
            <button key={s.label} type="button" className="draw-chip" disabled={busy} title={s.request} onClick={() => void drawIt(s.request)}>{s.label}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="b-btn" disabled={busy || !words.trim()}>
            {busy ? <span className="draw-spinner" aria-hidden /> : null}
            {busy ? "Drawing" : "Draw"}
          </button>
          <span className="text-[13px] b-muted num">{busy ? `F13 is drawing, ${seconds(elapsed)} s` : `${words.length}/300`}</span>
          <span className="sr-only" aria-live="polite">{busy ? "Drawing" : shown ? `Drawn in ${seconds(shown.ms)} seconds` : ""}</span>
        </div>
        {error ? <p role="alert" className="draw-error text-[13px]">{error}</p> : null}
      </form>

      {busy ? (
        <div className="b-card p-2 mt-4" aria-hidden>
          <div className="draw-wait aspect-[16/10] w-full" />
        </div>
      ) : shown ? (
        <figure className="b-card overflow-hidden mt-4 rise">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={shown.words} className="block w-full h-auto max-h-[70dvh] object-contain" style={{ background: plate }} />
          <figcaption className="p-4 border-t b-line flex flex-col gap-3">
            <p className="text-[14px]">{shown.words}</p>
            <div className="flex flex-wrap items-center gap-3">
              <div className="b-toggle" role="group" aria-label="Show drawing">
                <button type="button" aria-pressed={view === "brand"} onClick={() => setView("brand")}>In the brand</button>
                <button type="button" aria-pressed={view === "raw"} onClick={() => setView("raw")}>As F13 drew it</button>
              </div>
              <span className="mono text-[12px] b-muted num">drawn in {seconds(shown.ms)} s</span>
              <a className="b-btn ml-auto" href={src} download={fileName(host, shown.words, view === "raw")}>Download SVG</a>
            </div>
          </figcaption>
        </figure>
      ) : null}

      {drawings.length > 1 ? (
        <div className="mt-4">
          <p className="text-[13px] b-muted mb-2">Drawn on this visit</p>
          <div className="flex flex-wrap gap-2">
            {drawings.map((d) => (
              <button key={d.id} type="button" className="draw-thumb" aria-pressed={d.id === shown?.id} onClick={() => setShownId(d.id)} title={d.words} aria-label={`Show: ${d.words}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.brand} alt="" className="block w-[96px] h-[64px] object-contain" />
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
