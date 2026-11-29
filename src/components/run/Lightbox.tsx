"use client";
// A picture from the log, large: the screenshot or the drawings, one after another with the arrow keys.
import { useEffect, useRef } from "react";

export type LightItem = { src: string; title: string; /** The background a drawing was made for. */ paper?: string };
export type Shown = { items: LightItem[]; index: number };

export function Lightbox({ shown, onClose, onMove }: { shown: Shown | null; onClose: () => void; onMove: (index: number) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (shown && !d.open) {
      d.showModal();
      closeButton.current?.focus();
    }
    if (!shown && d.open) d.close();
  }, [shown]);

  const item = shown?.items[shown.index];
  const count = shown?.items.length ?? 0;
  const go = (step: number) => {
    if (shown && count > 1) onMove((shown.index + step + count) % count);
  };

  return (
    <dialog
      ref={dialog}
      className="rv-lightbox"
      aria-label={item?.title ?? "Picture"}
      onClose={onClose}
      // A click on the dimmed page around the picture closes it.
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        else if (e.key === "ArrowLeft") go(-1);
        else return;
        e.preventDefault();
      }}
    >
      {item ? (
        <figure className="rv-lightbox-body">
          <div className="rv-lightbox-frame" style={item.paper ? { background: item.paper } : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={item.src} src={item.src} alt={item.title} className="rv-lightbox-img" />
          </div>
          <figcaption className="rv-lightbox-bar">
            <span className="rv-lightbox-title">{item.title}</span>
            {count > 1 ? <span className="rv-lightbox-count num">{shown!.index + 1} of {count}</span> : null}
            <span className="rv-lightbox-actions">
              {count > 1 ? (
                <>
                  <button type="button" className="rv-btn rv-btn-ghost rv-btn-icon" aria-label="Previous picture" onClick={() => go(-1)}>
                    <svg viewBox="0 0 16 16" aria-hidden><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
                  </button>
                  <button type="button" className="rv-btn rv-btn-ghost rv-btn-icon" aria-label="Next picture" onClick={() => go(1)}>
                    <svg viewBox="0 0 16 16" aria-hidden><path d="M6 3.5 10.5 8 6 12.5" /></svg>
                  </button>
                </>
              ) : null}
              <button ref={closeButton} type="button" className="rv-btn rv-btn-ghost" onClick={() => dialog.current?.close()}>Close</button>
            </span>
          </figcaption>
        </figure>
      ) : null}
    </dialog>
  );
}
