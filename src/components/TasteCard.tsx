// One taste option rendered in the brand: same company, one axis changed.
import type { TastePreview } from "@/lib/taste.ts";
import { readableOn } from "@/lib/theme.ts";

export function TasteCard({ p, label, compact = false }: { p: TastePreview; label: string; compact?: boolean }) {
  const vivid = p.fill === "vivid";
  const dense = p.density === "dense";
  const bg = vivid ? p.accent : p.bg;
  const fg = vivid ? readableOn(p.accent) : p.text;
  const size = compact ? Math.round(p.size * 0.72) : p.size;
  return (
    <div
      className="w-full aspect-[4/3] overflow-hidden flex flex-col"
      style={{ background: bg, color: fg, fontFamily: p.font, borderRadius: p.radius, border: `1px solid color-mix(in srgb, ${fg} 14%, transparent)`, padding: compact ? (dense ? 14 : 20) : dense ? 18 : 28, gap: dense ? 8 : compact ? 10 : 14 }}
    >
      <span style={{ fontSize: 11, opacity: 0.7, letterSpacing: "0.02em" }}>{label}</span>
      <span style={{ fontSize: size, fontWeight: p.weight, lineHeight: 1.05, letterSpacing: "-0.02em", marginTop: dense ? 0 : "auto", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.headline}</span>
      <span style={{ fontSize: compact ? 12 : 13, opacity: 0.8, lineHeight: 1.45, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.sub}</span>
      {dense && p.bullets.length ? (
        <ul style={{ fontSize: 12, lineHeight: 1.4, opacity: 0.85, paddingLeft: 16, listStyle: "disc" }}>
          {p.bullets.map((b) => <li key={b}>{b}</li>)}
        </ul>
      ) : null}
      <span
        style={{
          alignSelf: "flex-start",
          marginTop: dense ? 4 : 6,
          fontSize: 13,
          fontWeight: 600,
          padding: "8px 14px",
          borderRadius: Math.max(p.radius - 4, 2),
          background: vivid ? fg : p.accent,
          color: vivid ? p.accent : readableOn(p.accent),
        }}
      >
        {p.cta}
      </span>
    </div>
  );
}
