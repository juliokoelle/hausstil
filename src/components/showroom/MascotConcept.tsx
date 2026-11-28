// The mascot concept: where the character comes from, how it is built, its forms and states, and its rules.
import type { MascotConcept as Concept } from "@/lib/guideline.ts";
import { Rich } from "./GuidelineDeep.tsx";

export function MascotConcept({ name, c, states, file }: { name: string; c: Concept; states: { name: string; file: string }[]; file: (p: string) => string }) {
  const drawn = (state: string) => states.find((s) => s.name === state)?.file;
  return (
    <div className="mt-12">
      <div className="flex flex-wrap items-baseline gap-3 mb-5 border-b b-line pb-3">
        <h3 className="text-[19px] font-[650] tracking-[-0.01em]">Concept</h3>
        <p className="ml-auto text-[13px] b-muted">Where {name} comes from, how it is built, how it is used</p>
      </div>
      <p className="text-[17px] leading-[1.5] max-w-[65ch]"><Rich text={c.derivation} /></p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        {([["Silhouette", c.anatomy.silhouette], ["Face", c.anatomy.face], ["Proportions", c.anatomy.proportions], ["Colors", c.anatomy.colors]] as const)
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="b-card p-4">
              <p className="text-[12px] b-muted">{k}</p>
              <p className="text-[14px] mt-1 leading-[1.5]"><Rich text={v} /></p>
            </div>
          ))}
      </div>

      <p className="text-[13px] b-muted mt-10 mb-3">States, each drawn by Gemini from the same character</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {c.states.map((s) => {
          const f = drawn(s.name);
          return (
            <div key={s.name} className="b-card p-2">
              {f ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={file(f)} alt={`${name}, ${s.name}`} className="w-full aspect-square object-contain" loading="lazy" />
              ) : (
                <div className="aspect-square grid place-items-center text-[12px] b-muted">Not drawn</div>
              )}
              <p className="text-[13px] font-[600] mt-2 px-1">{s.name}</p>
              <p className="text-[12px] b-muted px-1 pb-1 leading-[1.4]">{s.when || s.expression}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10">
        <div>
          <p className="text-[13px] b-muted mb-3">Forms, one job each</p>
          <ul className="flex flex-col gap-3">
            {c.forms.map((f) => (
              <li key={f.name} className="text-[14px] leading-[1.5]"><span className="font-[600]">{f.name}</span>{f.size ? <span className="b-muted"> · {f.size}</span> : null}<br />{f.job}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[13px] b-muted mb-3">Rules</p>
          <ul className="flex flex-col gap-2 text-[14px]">{c.rules.map((r) => <li key={r} className="leading-[1.5]"><Rich text={r} /></li>)}</ul>
        </div>
        <div>
          <p className="text-[13px] b-muted mb-3">Motion</p>
          <ul className="flex flex-col gap-2 text-[14px]">{c.motion.map((m) => <li key={m} className="leading-[1.5]"><Rich text={m} /></li>)}</ul>
          <p className="text-[13px] b-muted mt-6 mb-3">Where it appears</p>
          <ul className="flex flex-col gap-2 text-[14px]">{c.scenes.map((s) => <li key={s.place} className="leading-[1.5]"><span className="font-[600]">{s.place}</span>: {s.what}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}
