import { readFile } from "node:fs/promises";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isOwnerOnly, loadRepo } from "@/lib/repo.ts";
import { brandTheme } from "@/lib/theme.ts";
import { isSafeGradient } from "@/lib/brand/schema.ts";
import { usableFontLinks } from "@/lib/fonts.ts";
import { ThemeToggle } from "@/components/ThemeToggle.tsx";
import { Pictures } from "@/components/showroom/Pictures.tsx";
import { DrawStudio } from "@/components/showroom/DrawStudio.tsx";
import { drawSuggestions } from "@/lib/draw-request.ts";
import { RepoBrowser } from "@/components/showroom/RepoBrowser.tsx";
import { MotionDemo } from "@/components/showroom/MotionDemo.tsx";
import { CorrectBar } from "@/components/showroom/CorrectBar.tsx";
import { Touchpoints } from "@/components/showroom/Touchpoints.tsx";
import { Inspector } from "@/components/showroom/Inspector.tsx";
import { TasteFingerprint } from "@/components/showroom/TasteFingerprint.tsx";
import { MascotStudio } from "@/components/showroom/MascotStudio.tsx";
import { RestoreVersion } from "@/components/showroom/RestoreVersion.tsx";
import { GuidelineDeep } from "@/components/showroom/GuidelineDeep.tsx";
import { GuidelineRefresh } from "@/components/showroom/GuidelineRefresh.tsx";
import { MascotConcept } from "@/components/showroom/MascotConcept.tsx";
import { Reserved } from "@/components/showroom/Reserved.tsx";
import { PrivateLink } from "@/components/PrivateLink.tsx";
import { linkKeyFor } from "@/lib/private-link.ts";
import { readOwner } from "@/lib/owners.ts";
import { readComments } from "@/lib/comments.ts";
import { CommentLayer } from "@/components/showroom/CommentLayer.tsx";
import { guidelineKey } from "@/lib/guideline.ts";
import type { GuidelineFile } from "@/lib/guideline.ts";
import { studioCandidates } from "@/lib/mascot-studio.ts";
import type { TasteItem } from "@/components/showroom/TasteFingerprint.tsx";
import { AXES, previewFor } from "@/lib/taste.ts";
import type { Axis, TasteCopy } from "@/lib/taste.ts";
import type { Origin } from "@/lib/provenance.ts";
import type { Touchpoints as TouchpointCopy } from "@/lib/touchpoints.ts";
import { repoDir } from "@/lib/pipeline.ts";
import { within } from "@/lib/paths.ts";

export const dynamic = "force-dynamic";

// Type specimens are cut with "…" at the side only: the brand's tight line height must not cut off descenders (y, g, p).
const SPECIMEN: React.CSSProperties = { whiteSpace: "nowrap", textOverflow: "ellipsis", overflowX: "clip", overflowY: "visible", paddingBlock: "0.08em" };

function Section({ n, title, note, children }: { n: string; title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="py-14 border-t b-line" aria-labelledby={`s${n}`} data-comment-section={title}>
      <div className="flex items-baseline gap-3 mb-8">
        <span className="mono text-[12px] b-muted">{n}</span>
        <h2 id={`s${n}`} className="text-[26px] font-[650] tracking-[-0.02em]">{title}</h2>
        {note ? <span className="ml-auto text-[13px] b-muted">{note}</span> : null}
      </div>
      {children}
    </section>
  );
}

function originLabel(o: Origin | undefined): string {
  if (!o || o.kind === "site") return "From the site";
  if (o.kind === "inside") return "From your files";
  if (o.kind === "taste") return `Taste · ${o.label}`;
  return `Correction v${o.version}`;
}

const words = (t: string, n: number) => {
  const w = t.split(/\s+/);
  return w.length > n ? `${w.slice(0, n).join(" ")}…` : t;
};

export default async function BrandPage({ params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  const repo = await loadRepo(host);
  if (!repo) notFound();
  const { brand, company, visuals, files, versions, hasScreenshot, origins, tastePairs } = repo;
  // The proxy decided who this is: the admin or the owner of a private brand may change it, everyone else looks.
  const canEdit = (await headers()).get("x-inherit-authorized") === "1";
  // Comments are the owner's notes: visitors do not find them in the repository either.
  const repoFiles = canEdit ? files : files.filter((f) => !isOwnerOnly(f));
  const owner = await readOwner(host);
  const comments = canEdit ? await readComments(repoDir(host)) : [];
  const { style, native } = brandTheme(brand);
  const fontLinks = await usableFontLinks(brand);
  const t = brand.tokens;
  // The version in the URL makes every picture reload after a correction.
  const file = (p: string) => `/api/brands/${host}/file?path=${encodeURIComponent(p)}&v=${brand.version}`;
  const logo = brand.assets.logos[0];
  const logoSrc = logo?.svg ? `data:image/svg+xml;utf8,${encodeURIComponent(logo.svg)}` : logo?.src;
  const pictures = (visuals?.visuals ?? []).filter((v) => !v.error && v.kind !== "mascot");
  const mascot = brand.assets.mascot;
  // Each taste choice as the card it was chosen from; brands built before the pairs were kept get rebuilt cards.
  const candidates = await studioCandidates(repoDir(host), visuals);
  const guide = await readFile(within(repoDir(host), "brand", "guideline.json"), "utf8").then((x) => JSON.parse(x) as GuidelineFile, () => null);
  const guideStale = !guide || guide.key !== guidelineKey(brand);
  const hero = await readFile(within(repoDir(host), "brand", "touchpoints.json"), "utf8").then((t) => (JSON.parse(t) as TouchpointCopy).hero, () => null);
  const fallbackCopy: TasteCopy = {
    headline: hero?.headline ?? words(brand.identity.oneLine, 5),
    sub: hero?.sub ?? words(brand.identity.oneLine, 14),
    cta: hero?.cta ?? "Get started",
    bullets: company.products.slice(0, 3).map((p) => words(p.name, 5)),
  };
  const chosenRules = brand.rules.filter((r) => r.source === "chosen");
  const tasteItems: TasteItem[] = brand.taste.flatMap((t, i) => {
    const axis = AXES.find((a) => a.axis === t.axis);
    if (!axis) return [];
    const id = t.choice === "b" ? "b" : "a";
    const otherId = id === "a" ? "b" : "a";
    const pair = tastePairs?.find((p) => p.axis === t.axis);
    const pick = (x: "a" | "b") => pair?.options.find((o) => o.id === x)?.preview ?? previewFor(brand, t.axis as Axis, x, fallbackCopy);
    return [{
      axis: t.axis,
      label: t.label,
      // Only a rule the brand still has; a later correction may have replaced it.
      rule: [t.rule, pair?.options.find((o) => o.id === id)?.rule].find((r) => r && chosenRules.some((c) => c.text === r)) ?? (chosenRules.length === brand.taste.length ? chosenRules[i].text : ""),
      chosen: pick(id),
      other: { label: otherId === "a" ? axis.a : axis.b, preview: pick(otherId) },
    }];
  });
  const gradients = t.gradients.filter((g) => isSafeGradient(g.css));
  const material = t.material;
  const kindLabel = { intentional: "Intentional", drift: "Drift", conflict: "Conflict" } as const;

  return (
    <>
      {fontLinks.map((href) => <link key={href} rel="stylesheet" href={href} precedence="default" />)}
      <header className="bar">
        <a href="/" className="wordmark">inherit.</a>
        <span className="faint text-[13px] truncate">{host}</span>
        <span className="mono text-[12px] faint">v{brand.version}</span>
        {owner ? <span className="text-[12px] faint hidden sm:inline">Private showroom</span> : null}
        <div className="ml-auto flex items-center gap-3">
          {owner && canEdit ? <PrivateLink storageKey={linkKeyFor.brand(host)} variant="button" /> : null}
          <ThemeToggle />
        </div>
      </header>

      <div className="brand" data-native={native} style={style as React.CSSProperties}>
        <main className="mx-auto max-w-[1120px] px-6">
          <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_520px] gap-12 items-center py-16" data-comment-section="Hero">
            <div className="rise">
              {logoSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoSrc} alt={`${brand.identity.name} logo`} className="b-logo h-8 w-auto mb-8" />
              ) : (
                <p className="text-[15px] font-[650] mb-8">{brand.identity.name}</p>
              )}
              <h1 className="text-[44px] leading-[1.08] font-[600] max-w-[18ch]">{brand.identity.oneLine}</h1>
              <p className="mt-5 text-[16px] b-muted max-w-[56ch]">{company.overview.whatTheyDo.text}</p>
              <p className="mt-6 text-[13px] b-muted">
                For {brand.identity.audience.charAt(0).toLowerCase() + brand.identity.audience.slice(1)} ·{" "}
                <a className="b-link" href={brand.identity.sourceUrl} target="_blank" rel="noopener noreferrer">{host}</a>
              </p>
            </div>
            {hasScreenshot ? (
              <figure className="b-card b-frame overflow-hidden rise" style={{ animationDelay: "80ms" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={file("screenshot.png")} alt={`${host} as inherit saw it`} className="w-full block" />
                <figcaption className="px-4 py-3 text-[12px] b-muted border-t b-line">The site as inherit read it. This page now wears the brand it found there.</figcaption>
              </figure>
            ) : null}
          </section>

          <div className="pb-12">
            {canEdit ? <CorrectBar host={host} version={brand.version} /> : (
              <Reserved host={host}>This is a demo showroom. Its owner corrects the brand in plain words, comments on any part of it and draws the mascot again. Build one for your company to do the same.</Reserved>
            )}
          </div>

          <Section n="01" title="Guideline" note={`${t.colors.length} colors · ${brand.rules.length} rules`}>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {t.colors.map((c) => (
                <div key={c.hex + c.role} className="b-card overflow-hidden">
                  <div className="h-24 border-b b-line" style={{ background: c.hex }} />
                  <div className="p-3">
                    <div className="font-[600] text-[14px]">{c.name}</div>
                    <div className="mono text-[12px] b-muted">{c.hex} · {c.role}</div>
                    <p className="text-[12px] b-muted mt-2 line-clamp-3">{c.usage}</p>
                    {(() => {
                      const o = origins.colors[c.hex.toLowerCase()];
                      return o?.kind === "correction" ? (
                        <p className="text-[12px] mt-2 font-[600]" title={o.instruction}>Added by correction v{o.version}: &ldquo;{words(o.instruction, 8)}&rdquo;</p>
                      ) : (
                        <p className="text-[12px] b-muted mt-2">{originLabel(o)}</p>
                      );
                    })()}
                  </div>
                </div>
              ))}
            </div>

            {gradients.length || material.glass || material.grain ? (
              <div className="grid grid-cols-1 md:grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4 mt-4">
                {(gradients.length ? gradients : [{ name: "Surface", css: "linear-gradient(135deg, var(--b-surface), var(--b-bg))", usage: "" }]).map((g, i) => (
                  <div key={g.name + i} className="b-card overflow-hidden">
                    <div className={`relative h-44 border-b b-line ${material.grain ? "grain" : ""}`} style={{ background: g.css }}>
                      {material.glass && i === 0 ? (
                        <div className="glass absolute left-4 right-4 bottom-4 px-4 py-3 text-[13px]" style={{ color: "#ffffff" }}>
                          <span className="font-[600]">Liquid glass</span>
                          <span className="opacity-70"> · blur 24, saturate 1.4{material.grain ? ", grain" : ""}</span>
                        </div>
                      ) : null}
                    </div>
                    <div className="p-3">
                      <div className="font-[600] text-[14px]">{g.name}</div>
                      {g.usage ? <p className="text-[12px] b-muted mt-1 line-clamp-3">{g.usage}</p> : null}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-8 mt-10">
              <div className="b-card p-6 min-w-0">
                <p className="text-[13px] b-muted mb-4">{[...new Set(t.typography.families.map((f) => `${f.name.split(",")[0].replace(/["']/g, "")} (${f.role})`))].join(" · ")}</p>
                <div className="flex flex-col gap-4">
                  {t.typography.scale.map((s) => (
                    <div key={s.name} className="flex items-baseline gap-4 border-t b-line pt-3 first:border-t-0 first:pt-0">
                      <span className="mono text-[12px] b-muted w-16 shrink-0">{s.name}</span>
                      <span className="min-w-0" style={{ ...SPECIMEN, fontSize: Math.min(s.sizePx, 56), fontWeight: s.weight, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, fontFamily: s.name === "body" || s.name === "small" || s.name === "caption" ? "var(--b-font-body)" : "var(--b-font-heading)" }}>
                        {s.name === "body" || s.name === "small" || s.name === "caption" ? brand.voice.examples[0] ?? brand.identity.oneLine : brand.identity.name}
                      </span>
                      <span className="mono text-[12px] b-muted ml-auto shrink-0">{s.sizePx}/{s.weight}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <MotionDemo easing={t.motion.easing[0]?.value ?? "ease-out"} ms={t.motion.durationsMs[0]?.ms ?? 200} label={t.motion.easing[0]?.name ?? "Motion"} />
                <div className="b-card p-4 text-[13px]">
                  <p className="font-[600]">Motion</p>
                  <p className="b-muted mt-1">{t.motion.principle}</p>
                </div>
                <div className="b-card p-4 text-[13px] flex items-end gap-3">
                  {[t.radii.smallPx, t.radii.mediumPx, t.radii.largePx].map((r, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <span className="block h-12 w-12 border-2" style={{ borderColor: "var(--b-text)", borderRadius: r }} />
                      <span className="mono text-[12px] b-muted">{r}px</span>
                    </div>
                  ))}
                  <span className="ml-auto b-muted">Radii</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
              <div>
                <p className="font-[600]">Voice</p>
                <p className="b-muted text-[14px] mt-1">{brand.voice.traits.join(", ").toLowerCase()}</p>
                {brand.voice.examples.slice(0, 2).map((q) => <blockquote key={q} className="mt-4 border-l-2 b-line pl-3 text-[14px]">{q}</blockquote>)}
              </div>
              <div>
                <p className="font-[600]">Do</p>
                <ul className="mt-2 flex flex-col gap-2 text-[14px] b-muted">{brand.voice.do.map((d) => <li key={d}>{d}</li>)}</ul>
              </div>
              <div>
                <p className="font-[600]">Don&apos;t</p>
                <ul className="mt-2 flex flex-col gap-2 text-[14px] b-muted">{brand.voice.dont.map((d) => <li key={d}>{d}</li>)}</ul>
              </div>
            </div>

            {tasteItems.length ? <TasteFingerprint items={tasteItems} /> : null}
            {guide ? <GuidelineDeep brand={brand} g={guide.guideline} /> : null}
            {guideStale && canEdit ? <GuidelineRefresh host={host} version={brand.version} missing={!guide} /> : null}
          </Section>

          {mascot ? (
            <Section n="02" title={`Meet ${mascot.name}`} note={visuals?.mascot.chosen === "own" ? "Their own mascot, from the company's files, used as it is" : "Rendered in our art direction, chosen and refined by a person"}>
              <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-12 items-center">
                {mascot.images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={file(mascot.images[0].path)} alt={mascot.name} className="mascot w-full aspect-square object-contain" />
                ) : null}
                <div>
                  <p className="text-[20px] leading-[1.4]">{visuals?.mascot.concept}</p>
                  {visuals?.mascot.why ? <p className="b-muted mt-3 text-[14px] max-w-[60ch]">{visuals.mascot.why}</p> : null}
                  <p className="mt-3 text-[14px] max-w-[60ch]">{mascot.personality}</p>
                  {visuals?.mascot.comment ? <p className="mt-3 text-[13px] b-muted">Redrawn after the note: &ldquo;{visuals.mascot.comment}&rdquo;</p> : null}
                  <p className="b-muted mt-3 text-[13px]">It moves with {brand.identity.name}&apos;s own easing curve, read from the website&apos;s CSS.</p>
                </div>
              </div>
              {guide?.concept ? <MascotConcept name={mascot.name} c={guide.concept} states={guide.states} file={file} /> : null}
              {canEdit ? <MascotStudio host={host} version={brand.version} initial={candidates} current={mascot.images[0]?.path ?? null} /> : null}
            </Section>
          ) : null}

          {/* Always shown: the studio draws live even for a brand without planned pictures. */}
          <Section n="03" title={`${brand.identity.name}, drawn`} note={pictures.length ? `${pictures.length} pictures from the context` : "Drawn live from the context"}>
            {pictures.length ? <div className="mb-12"><Pictures host={host} pictures={pictures} version={brand.version} /></div> : null}
            <DrawStudio host={host} name={brand.identity.name} native={native} suggestions={drawSuggestions(brand, company)} />
          </Section>

          <Section n="04" title="Touchpoints" note="Layout from the tokens, copy in the voice, checked">
            <Touchpoints host={host} version={brand.version} name={brand.identity.name} logoSrc={logoSrc} mascotSrc={mascot?.images[0] ? file(mascot.images[0].path) : undefined} taste={brand.taste} gradient={gradients[0]?.css} glass={material.glass} grain={material.grain} />
          </Section>

          <Section n="05" title="Inspector" note="Any agent's draft, checked and fixed on-brand">
            {canEdit ? <Inspector host={host} name={brand.identity.name} fontLinks={fontLinks} /> : (
              <Reserved host={host}>Paste any agent&apos;s draft here and inherit checks it against these rules, then fixes what breaks them: colors snapped to the palette, fonts with their fallbacks, copy in the voice.</Reserved>
            )}
          </Section>

          <Section n="06" title="Audit" note="What is intentional, what drifted">
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {brand.audit.map((a) => (
                <li key={a.finding} className="b-card p-5">
                  <p className="text-[12px] font-[600]" style={{ color: a.kind === "intentional" ? "var(--ok)" : a.kind === "drift" ? "var(--warn)" : "var(--crit)" }}>{kindLabel[a.kind]}</p>
                  <p className="font-[600] mt-1">{a.finding}</p>
                  <p className="text-[13px] b-muted mt-2">{a.evidence}</p>
                  <p className="text-[13px] mt-2">{a.suggestion}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section n="07" title="Rules agents follow" note="Every rule is one checkable instruction">
            <ol className="flex flex-col">
              {brand.rules.map((r, i) => (
                <li key={r.id} className="grid grid-cols-[32px_96px_minmax(0,1fr)_auto] gap-3 py-3 border-t b-line first:border-t-0 text-[14px]">
                  <span className="mono text-[12px] b-muted pt-[2px]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[13px] b-muted">{r.area}</span>
                  <span>{r.text}</span>
                  <span className="text-[12px] b-muted text-right" title={(() => { const o = origins.rules[r.id]; return o?.kind === "correction" ? o.instruction : undefined; })()}>{originLabel(origins.rules[r.id])}</span>
                </li>
              ))}
            </ol>
          </Section>

          <Section n="08" title="Context repository" note={`${repoFiles.length} files, every fact with its source`}>
            <RepoBrowser host={host} files={repoFiles} />
          </Section>

          <Section n="09" title="Versions" note="The brand maintains itself">
            <ul className="flex flex-col text-[14px]">
              {versions.map((v) => {
                const change = repo.changes.find((c) => c.version === v.version);
                return (
                  <li key={v.version} className="grid grid-cols-[56px_minmax(0,1fr)_auto] md:grid-cols-[64px_150px_minmax(0,1fr)_auto] gap-4 py-3 border-t b-line first:border-t-0">
                    <span className="mono">v{v.version}</span>
                    <span className="b-muted num hidden md:block">{new Date(v.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
                    <span>{change ? <>&ldquo;{change.instruction}&rdquo;. <span className="b-muted">{change.summary}</span></> : <span className="b-muted">Built from the website</span>}</span>
                    {v.version === brand.version ? <span className="text-[13px]">current</span> : canEdit ? <RestoreVersion host={host} version={v.version} /> : <span />}
                  </li>
                );
              })}
            </ul>
          </Section>
        </main>
        {canEdit ? <CommentLayer host={host} initial={comments} /> : null}
      </div>
    </>
  );
}
