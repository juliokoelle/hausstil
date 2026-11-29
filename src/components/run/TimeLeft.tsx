"use client";
// How long a question still waits, the same on every question card of the build page.
import { clock } from "./model.ts";

/** How long is left to choose: a thin line along the top of the question that empties. */
export function TimeBar({ left, wait }: { left: number; wait: number }) {
  return <span className="rv-ask-timer" aria-hidden><i style={{ transform: `scaleX(${wait > 0 ? Math.min(1, left / wait) : 0})` }} /></span>;
}

/**
 * The time left in words. A pair that was just chosen keeps the line's room, so nothing under it moves. `ended` is
 * what happens at 0:00, for a card where nothing gets decided for the person.
 */
export function TimeLine({ left, then, act = "to choose", ended = "inherit decides now", hidden = false }: { left: number; then: string; act?: string; ended?: string; hidden?: boolean }) {
  return (
    <p className="rv-ask-time num" data-soon={left <= 30_000 ? "" : undefined} style={hidden ? { visibility: "hidden" } : undefined}>
      {left > 0 ? `${clock(left)} ${act}, then ${then}` : ended}
    </p>
  );
}
