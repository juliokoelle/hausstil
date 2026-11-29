"use client";
import { useEffect, useRef, useState } from "react";

type Pic = { id: string; title: string; kind: string; basedOn: string; checkScore: number | null; file: string };

// What each kind of picture is, in the showroom's words; brands not yet redrawn still carry chart and diagram.
const KIND_LABEL: Record<string, string> = { sheet: "Product sheet", flow: "How it works", matrix: "Positioning", map: "Map", timeline: "Timeline", infographic: "Who uses it", chart: "Chart", diagram: "Diagram" };
const kindLabel = (kind: string) => KIND_LABEL[kind] ?? kind;

/** Each F13 picture with its original next to it: the brand is a layer you can switch off. A click opens it large. */
export function Pictures({ host, pictures, version }: { host: string; pictures: Pic[]; version: string }) {
  const [view, setView] = useState<"brand" | "original">("brand");
  const [open, setOpen] = useState<number | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const src = (p: Pic) => {
    const file = view === "brand" ? `brand/${p.file}` : `brand/${p.file.replace(/\/([^/]+)$/, "/raw/$1")}`;
    return `/api/brands/${host}/file?path=${encodeURIComponent(file)}&v=${version}`;
  };
  const step = (by: number) => setOpen((i) => (i === null ? i : (i + by + pictures.length) % pictures.length));

  useEffect(() => {
    const d = box.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);

  const toggle = (
    <div className="b-toggle" role="group" aria-label="Show pictures">
      <button type="button" aria-pressed={view === "brand"} onClick={() => setView("brand")}>In the brand</button>
      <button type="button" aria-pressed={view === "original"} onClick={() => setView("original")}>As F13 drew it</button>
    </div>
  );
  const current = open !== null ? pictures[open] : null;

  return (
    <div>
      <p className="text-[15px] max-w-[68ch] mb-4">
        F13 draws facts from the company context as vector pictures: what the product does, how it works, where the company stands and who uses it. inherit then paints them in the brand. The vectors stay the same, so every picture follows when the brand changes.
      </p>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        {toggle}
        <span className="text-[13px] b-muted">Click a picture to see it large.</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {pictures.map((p, i) => (
          <figure key={p.id} className="b-card overflow-hidden">
            <button type="button" className="pic-open block w-full" onClick={() => setOpen(i)} aria-label={`Open ${p.title} large`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src(p)} alt={p.title} className="w-full aspect-[4/3] object-contain" style={{ background: view === "brand" ? "var(--b-bg)" : "#ffffff" }} loading="lazy" />
            </button>
            <figcaption className="px-4 py-3 border-t b-line">
              <div className="flex items-baseline gap-2">
                <span className="font-[600] text-[14px]">{p.title}</span>
                {p.checkScore !== null ? <span className="ml-auto mono text-[12px] b-muted">{p.checkScore}/100</span> : null}
              </div>
              <p className="text-[12px] b-muted mt-1 line-clamp-2">{kindLabel(p.kind)} · {p.basedOn}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      <dialog
        ref={box}
        className="lightbox"
        aria-label={current ? current.title : "Picture"}
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {current ? (
          <figure className="flex flex-col">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src(current)} alt={current.title} className="w-full max-h-[70dvh] object-contain" style={{ background: view === "brand" ? "var(--b-bg)" : "#ffffff" }} />
            <figcaption className="p-4 border-t b-line flex flex-col gap-3">
              <div>
                <p className="font-[600] text-[16px]">{current.title}</p>
                <p className="text-[13px] b-muted mt-1">{kindLabel(current.kind)} · {current.basedOn}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {toggle}
                <span className="mono text-[12px] b-muted num">{(open ?? 0) + 1} of {pictures.length}</span>
                <div className="ml-auto flex gap-2">
                  <button type="button" className="b-btn" onClick={() => step(-1)} aria-label="Previous picture">←</button>
                  <button type="button" className="b-btn" onClick={() => step(1)} aria-label="Next picture">→</button>
                  <button type="button" className="b-btn" onClick={() => setOpen(null)}>Close</button>
                </div>
              </div>
            </figcaption>
          </figure>
        ) : null}
      </dialog>
    </div>
  );
}
