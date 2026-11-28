"use client";
import { useState } from "react";

/** The brand's own easing and duration, as measured on its website. */
export function MotionDemo({ easing, ms, label }: { easing: string; ms: number; label: string }) {
  const [on, setOn] = useState(false);
  return (
    <button type="button" onClick={() => setOn((v) => !v)} className="w-full text-left b-card p-4" aria-label={`Play ${label}`}>
      <div className="relative h-8 rounded-full" style={{ background: "color-mix(in srgb, var(--b-text) 6%, transparent)" }}>
        <span className="absolute top-1 left-1 h-6 w-6 rounded-full"
          style={{ background: "var(--b-action)", transform: on ? "translateX(calc(100% * 9))" : "none", transition: `transform ${ms * 3}ms ${easing}` }} />
      </div>
      <div className="mt-3 flex items-baseline gap-2 text-[13px]">
        <span className="font-[600]">{label}</span>
        <span className="mono text-[12px] b-muted truncate">{easing} · {ms}ms</span>
      </div>
      <p className="text-[12px] b-muted mt-1">Tap to play, slowed down three times</p>
    </button>
  );
}
