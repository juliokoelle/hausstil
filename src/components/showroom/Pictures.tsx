"use client";
import { useState } from "react";

type Pic = { id: string; title: string; kind: string; basedOn: string; checkScore: number | null; file: string };

/** Each F13 picture with its original next to it: the brand is a layer you can switch off. */
export function Pictures({ host, pictures, version }: { host: string; pictures: Pic[]; version: string }) {
  const [view, setView] = useState<"brand" | "original">("brand");
  const src = (p: Pic) => {
    const file = view === "brand" ? `brand/${p.file}` : `brand/${p.file.replace(/\/([^/]+)$/, "/raw/$1")}`;
    return `/api/brands/${host}/file?path=${encodeURIComponent(file)}&v=${version}`;
  };
  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="b-toggle" role="group" aria-label="Show pictures">
          <button type="button" aria-pressed={view === "brand"} onClick={() => setView("brand")}>In the brand</button>
          <button type="button" aria-pressed={view === "original"} onClick={() => setView("original")}>As F13 drew it</button>
        </div>
        <span className="text-[13px] b-muted">Same vectors. The brand is applied on top, so every picture follows when the brand changes.</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {pictures.map((p) => (
          <figure key={p.id} className="b-card overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src(p)} alt={p.title} className="w-full aspect-[4/3] object-contain" style={{ background: view === "brand" ? "var(--b-bg)" : "#ffffff" }} loading="lazy" />
            <figcaption className="px-4 py-3 border-t b-line">
              <div className="flex items-baseline gap-2">
                <span className="font-[600] text-[14px]">{p.title}</span>
                {p.checkScore !== null ? <span className="ml-auto mono text-[12px] b-muted">{p.checkScore}/100</span> : null}
              </div>
              <p className="text-[12px] b-muted mt-1 line-clamp-2">{p.kind} · {p.basedOn}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
