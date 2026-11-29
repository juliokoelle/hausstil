// The full guideline: brand core, one job per color, type levels, form and motion, voice, and what the brand is not.
import type { Brand } from "@/lib/brand/schema.ts";
import type { Guideline } from "@/lib/guideline.ts";

function Block({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <div className="mt-14">
      <div className="flex flex-wrap items-baseline gap-3 mb-5 border-b b-line pb-3">
        <h3 className="text-[19px] font-[650] tracking-[-0.01em]">{title}</h3>
        {note ? <p className="ml-auto text-[13px] b-muted"><Rich text={note} /></p> : null}
      </div>
      {children}
    </div>
  );
}

/** Model text may mark values as `code`; show those in mono instead of raw backticks. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/`([^`]+)`/g);
  return <>{parts.map((p, i) => (i % 2 ? <code key={i} className="mono text-[0.92em] px-1 rounded-[4px]" style={{ background: "color-mix(in srgb, var(--b-text) 8%, transparent)" }}>{p}</code> : p))}</>;
}

/** "Never: Never use X" reads twice; the prefix wins and the item's own "Never" goes. */
const withoutPrefix = (x: string, prefix?: string) => {
  if (!prefix) return x;
  const word = prefix.replace(/:$/, "");
  const rest = x.replace(new RegExp(`^${word}\\s*:?\\s*`, "i"), "");
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};

const List = ({ items, prefix }: { items: string[]; prefix?: string }) => (
  <ul className="flex flex-col gap-2 text-[14px]">
    {items.map((x) => <li key={x} className="leading-[1.5]">{prefix ? <span className="b-muted">{prefix} </span> : null}<Rich text={withoutPrefix(x, prefix)} /></li>)}
  </ul>
);

export function GuidelineDeep({ brand, g }: { brand: Brand; g: Guideline }) {
  const palette = brand.tokens.colors;
  const colorOf = (label: string) => {
    const hex = label.match(/#[0-9a-fA-F]{6}/)?.[0];
    return hex ?? palette.find((c) => label.toLowerCase().includes(c.name.toLowerCase()))?.hex ?? "var(--b-line)";
  };
  const total = g.color.ratio.reduce((s, r) => s + r.percent, 0) || 100;
  const heading = "var(--b-font-heading)";

  return (
    <div>
      <Block title="Brand core" note="What every decision below comes from">
        <blockquote className="text-[30px] leading-[1.15] tracking-[-0.02em] font-[600] max-w-[28ch]" style={{ fontFamily: heading }}>
          &ldquo;{g.core.claim}&rdquo;
        </blockquote>
        <p className="text-[13px] b-muted mt-2">{g.core.claimIsTheirs ? "Their own line" : "Proposed in their voice"}</p>
        <p className="text-[17px] mt-6 max-w-[60ch] leading-[1.5]">{g.core.idea}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {g.core.values.map((v) => (
            <div key={v.name} className="b-card p-5">
              <p className="text-[17px] font-[650]">{v.name}</p>
              <p className="text-[14px] mt-2 leading-[1.5]"><Rich text={v.meaning} /></p>
              {v.showsAs ? <p className="text-[13px] b-muted mt-3 leading-[1.5]"><Rich text={v.showsAs} /></p> : null}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <div>
            <p className="text-[13px] b-muted">Register</p>
            {g.core.register.between.length === 2 ? <p className="text-[17px] font-[600] mt-1">Between {g.core.register.between[0]} and {g.core.register.between[1]}</p> : null}
            <p className="text-[14px] mt-2 leading-[1.5]"><Rich text={g.core.register.explanation} /></p>
            {g.core.metaphors.length ? (
              <>
                <p className="text-[13px] b-muted mt-6">What the name and mark suggest</p>
                <div className="mt-2"><List items={g.core.metaphors} /></div>
              </>
            ) : null}
          </div>
          <div className="b-card p-5">
            <p className="text-[13px] b-muted">Verdict on the identity today</p>
            <p className="text-[15px] mt-2 leading-[1.55]"><Rich text={g.core.verdict} /></p>
          </div>
        </div>
      </Block>

      <Block title="Color system" note="Every color has exactly one job">
        {g.color.ratio.length ? (
          <>
        <div className="flex h-10 w-full overflow-hidden rounded-[var(--b-radius)] border b-line" role="img" aria-label={`Ratio: ${g.color.ratio.map((r) => `${r.label} ${r.percent}%`).join(", ")}`}>
              {g.color.ratio.map((r) => <div key={r.label} style={{ width: `${(r.percent / total) * 100}%`, background: colorOf(r.label) }} title={`${r.label} ${r.percent}%`} />)}
            </div>
            <p className="text-[12px] b-muted mt-2">{g.color.ratio.map((r) => `${r.label.replace(/\s*\(#[^)]*\)?/g, "")} ${r.percent}%`).join(" · ")}</p>
          </>
        ) : null}
        <div className="flex flex-col mt-6">
          {g.color.roles.map((c) => (
            <div key={c.hex + c.name} className="grid grid-cols-[48px_minmax(0,1fr)] md:grid-cols-[48px_200px_minmax(0,1fr)_minmax(0,1fr)] gap-4 py-4 border-t b-line first:border-t-0 items-start">
              <span className="block h-12 w-12 rounded-[var(--b-radius)] border b-line" style={{ background: c.hex }} />
              <div>
                <p className="font-[600] text-[14px]">{c.name}</p>
                <p className="mono text-[12px] b-muted">{c.hex}</p>
                {c.onLight || c.onDark ? (
                  <p className="text-[12px] b-muted mt-1 flex items-center gap-2">
                    {c.onLight ? <><span className="inline-block h-3 w-3 rounded-full border b-line" style={{ background: c.onLight }} />on light {c.onLight}</> : null}
                    {c.onDark ? <><span className="inline-block h-3 w-3 rounded-full border b-line" style={{ background: c.onDark }} />on dark {c.onDark}</> : null}
                  </p>
                ) : null}
              </div>
              <p className="text-[14px] leading-[1.5] md:col-auto col-span-2 md:col-span-1"><Rich text={c.job} /></p>
              <div className="col-span-2 md:col-span-1">{c.never.length ? <List items={c.never} prefix="Never:" /> : null}</div>
            </div>
          ))}
        </div>
        {g.color.gradients.length || g.color.forbidden.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
            {g.color.gradients.length ? <div><p className="text-[13px] b-muted mb-2">Gradients</p><List items={g.color.gradients.map((x) => `${x.name}: ${x.use}`)} /></div> : <div />}
            {g.color.forbidden.length ? <div><p className="text-[13px] b-muted mb-2">Not in this brand</p><List items={g.color.forbidden} /></div> : null}
          </div>
        ) : null}
      </Block>

      <Block title="Type" note={g.type.families.map((f) => `${f.name}${f.role ? ` (${f.role})` : ""}`).join(" · ")}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {g.type.families.map((f) => (
            <div key={f.name} className="b-card p-4">
              <p className="font-[600]">{f.name}</p>
              <p className="text-[13px] b-muted mt-1 leading-[1.5]"><Rich text={f.why} /></p>
            </div>
          ))}
        </div>
        <div className="flex flex-col">
          {g.type.levels.map((l) => (
            <div key={l.name} className="grid grid-cols-[88px_minmax(0,1fr)] md:grid-cols-[88px_minmax(0,1fr)_220px] gap-4 py-4 border-t b-line first:border-t-0 items-baseline">
              <span className="mono text-[12px] b-muted">{l.name}</span>
              <span className="min-w-0" style={{ whiteSpace: "nowrap", textOverflow: "ellipsis", overflowX: "clip", overflowY: "visible", paddingBlock: "0.08em", fontSize: Math.min(l.sizePx, 64), lineHeight: l.lineHeight, fontWeight: l.weight, fontFamily: l.sizePx >= 20 ? heading : "var(--b-font-body)" }}>
                {l.sizePx >= 20 ? brand.identity.name : g.core.idea}
              </span>
              <span className="text-[12px] b-muted col-span-2 md:col-span-1">
                <span className="mono">{l.sizePx}/{l.lineHeight} · {l.weight}</span> · <Rich text={l.use} />
              </span>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
          {g.type.treatments.length ? <div><p className="text-[13px] b-muted mb-2">Treatments</p><List items={g.type.treatments} /></div> : <div />}
          {g.type.limits.length ? <div><p className="text-[13px] b-muted mb-2">Never</p><List items={g.type.limits} /></div> : null}
        </div>
      </Block>

      <Block title="Form and motion" note={g.form.grid}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            {/* One fixed column for the shapes, so they line up however long each label is. */}
            <ul className="flex flex-col gap-3">
              {g.form.radii.map((r) => (
                <li key={r.part} className="grid grid-cols-[80px_minmax(0,1fr)] items-center gap-4">
                  <span className="block h-12 w-20 border-2" style={{ borderColor: "var(--b-text)", borderRadius: Math.min(r.px, 24) }} />
                  <span className="text-[13px] leading-[1.45]"><span className="mono">{r.px}px</span> <span className="b-muted">· {r.part}</span></span>
                </li>
              ))}
            </ul>
            <div className="mt-6"><List items={[`Shadow: ${g.form.shadow}`, `Focus: ${g.form.focus}`, ...g.form.layout]} /></div>
          </div>
          <div className="flex flex-col gap-3">
            {g.motion.curves.map((c) => (
              <div key={c.name} className="b-card p-4">
                <p className="font-[600] text-[14px]">{c.name} <span className="mono text-[12px] b-muted">{c.value}</span></p>
                <p className="text-[13px] b-muted mt-1"><Rich text={c.use} /></p>
              </div>
            ))}
            <List items={[...g.motion.durations.map((d) => `${d.name} ${d.ms} ms: ${d.use}`), ...g.motion.behaviors]} />
          </div>
        </div>
      </Block>

      <Block title="Voice" note={g.voice.address.map((a) => `${a.channel}: ${a.form}`).join(" · ")}>
        <p className="text-[20px] leading-[1.4] max-w-[50ch]" style={{ fontFamily: heading }}>{g.voice.character}</p>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-8 mt-8">
          <div>
            <p className="text-[13px] b-muted mb-2">How it writes</p>
            <List items={g.voice.rules} />
            {g.voice.banned.length ? (
              <>
                <p className="text-[13px] b-muted mt-6 mb-2">Never says</p>
                <p className="flex flex-wrap gap-2">{g.voice.banned.map((b) => <span key={b} className="text-[13px] px-2 py-1 rounded-[var(--b-radius)] border b-line line-through b-muted">{b}</span>)}</p>
              </>
            ) : null}
          </div>
          <div className="flex flex-col gap-3">
            {g.voice.examples.map((e) => (
              <div key={e.situation} className="b-card p-4">
                <p className="text-[12px] b-muted">{e.situation}</p>
                <p className="text-[15px] mt-1 leading-[1.5]">&ldquo;<Rich text={e.line} />&rdquo;</p>
              </div>
            ))}
          </div>
        </div>
      </Block>

      <Block title="Not us" note="What this brand never does">
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[14px]">
          {g.not.map((n) => <li key={n} className="b-card p-4 leading-[1.5]"><Rich text={n} /></li>)}
        </ul>
      </Block>
    </div>
  );
}
