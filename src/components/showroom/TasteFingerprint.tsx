"use client";
import { useState } from "react";
import type { TastePreview } from "@/lib/taste.ts";
import { TasteCard } from "@/components/TasteCard.tsx";

export type TasteItem = { axis: string; label: string; rule: string; chosen: TastePreview; other: { label: string; preview: TastePreview } };

/** The four choices a person made. Each one opens the card it was chosen from and the rule it became. */
export function TasteFingerprint({ items }: { items: TasteItem[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const item = items.find((i) => i.axis === open);
  return (
    <div className="mt-10 b-card p-5">
      <div className="flex flex-wrap items-baseline gap-3">
        <p className="font-[600]">Taste</p>
        <p className="ml-auto text-[13px] b-muted">Chosen by a person in four A/B pairs. Open one to see the example.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
        {items.map((t) => (
          <button
            key={t.axis}
            type="button"
            aria-expanded={open === t.axis}
            onClick={() => setOpen(open === t.axis ? null : t.axis)}
            className="taste-chip text-left border-t b-line pt-3 pb-1 min-h-[44px]"
            style={{ borderTopColor: open === t.axis ? "var(--b-text)" : undefined }}
          >
            <span className="block text-[12px] b-muted">{t.axis}</span>
            <span className="block text-[17px] font-[600] mt-1">{t.label}</span>
          </button>
        ))}
      </div>
      {item ? (
        <div key={item.axis} className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-5 mt-5 rise">
          <div>
            <TasteCard p={item.chosen} label={`${item.label}, chosen`} compact />
          </div>
          <div className="opacity-45" aria-label={`${item.other.label}, not chosen`}>
            <TasteCard p={item.other.preview} label={`${item.other.label}, not chosen`} compact />
          </div>
          <div>
            {item.rule ? (
              <>
                <p className="text-[12px] b-muted">Became this rule</p>
                <p className="text-[14px] mt-1 leading-[1.5]">{item.rule}</p>
                <p className="text-[12px] b-muted mt-4">Every agent follows it from now on, the touchpoints below included.</p>
              </>
            ) : (
              <>
                <p className="text-[12px] b-muted">Rule replaced</p>
                <p className="text-[14px] mt-1 leading-[1.5]">A later correction replaced the rule this choice made. The correction wins; it is listed under Versions.</p>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
