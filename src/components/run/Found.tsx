"use client";
// What each step found, shown in its line of the build log, plus the skeletons while a step works.
import { useEffect, useRef, useState } from "react";
import type { RunEvent } from "@/lib/pipeline.ts";
import { copyText } from "./copy.ts";
import { measureTone } from "./figure-tone.ts";
import type { Tone } from "./figure-tone.ts";
import type { LightItem } from "./Lightbox.tsx";
import { drawTiles, fontNames } from "./model.ts";

type Look = Extract<RunEvent, { type: "look" }>;
type Read = Extract<RunEvent, { type: "read" }>;
type Brand = Extract<RunEvent, { type: "brand" }>;
type Company = Extract<RunEvent, { type: "company" }>;
type Plan = Extract<RunEvent, { type: "plan" }>;
type Visual = Extract<RunEvent, { type: "visual" }>;
type Sources = Extract<RunEvent, { type: "sources" }>;
type Answered = Extract<RunEvent, { type: "answered" }>;

/** Open pictures large, starting at one of them. */
export type Open = (items: LightItem[], index: number) => void;

const hostOf = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};
const pathOf = (u: string) => {
  try {
    const p = new URL(u).pathname.replace(/\/$/, "");
    return p || "/";
  } catch {
    return u;
  }
};
const webUrl = (u: string) => /^https?:\/\//i.test(u);

/** An image that fades in once it has loaded, also when it came from the cache before React was ready. */
export function Img({ className = "", onReady, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { alt: string; onReady?: (img: HTMLImageElement) => void }) {
  const [loaded, setLoaded] = useState(false);
  const ready = (img: HTMLImageElement) => {
    setLoaded(true);
    onReady?.(img);
  };
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      ref={(el) => {
        if (el?.complete && el.naturalWidth > 0 && !loaded) ready(el);
      }}
      onLoad={(e) => ready(e.currentTarget)}
      className={`rv-img ${loaded ? "rv-img-on" : ""} ${className}`}
    />
  );
}

/**
 * A figure on its stage: a soft gradient that follows light and dark with a glow in the brand's accent,
 * lifted behind a dark figure in dark mode and deepened behind a light one in light mode.
 */
export function Figure({ src, alt = "", className }: { src: string; alt?: string; className: string }) {
  const [tone, setTone] = useState<Tone | null>(null);
  return (
    <span className={`rv-figstage ${className}`} data-tone={tone ?? undefined}>
      <Img src={src} alt={alt} className="rv-figstage-img" onReady={(img) => setTone(measureTone(img))} />
    </span>
  );
}

export function Skeleton({ kind }: { kind: "shot" | "chips" | "swatches" | "lines" | "figures" }) {
  if (kind === "shot") return <div className="rv-found"><div className="rv-browser rv-skel-block" aria-hidden><div className="rv-browser-bar"><i /><i /><i /></div><div className="rv-skel rv-skel-shot" /></div></div>;
  if (kind === "chips") return <div className="rv-found rv-skel-row" aria-hidden>{[64, 88, 72, 96, 60].map((w, i) => <span key={i} className="rv-skel rv-skel-chip" style={{ width: w }} />)}</div>;
  if (kind === "swatches") return <div className="rv-found rv-swatches" aria-hidden>{[0, 1, 2, 3].map((i) => <span key={i} className="rv-skel rv-skel-swatch" />)}</div>;
  if (kind === "figures") return <div className="rv-found rv-figs" aria-hidden>{[0, 1, 2].map((i) => <span key={i} className="rv-skel rv-skel-fig" />)}</div>;
  return <div className="rv-found rv-skel-lines" aria-hidden><span className="rv-skel" style={{ width: "92%" }} /><span className="rv-skel" style={{ width: "74%" }} /></div>;
}

export function LookFound({ look, src, onOpen }: { look: Look; src: string; onOpen: Open }) {
  const fonts = fontNames(look.fonts).slice(0, 3);
  return (
    <div className="rv-found">
      <figure className="rv-browser">
        <div className="rv-browser-bar" aria-hidden><i /><i /><i /><span>{look.host}</span></div>
        <button type="button" className="rv-shot-btn" aria-label={`Enlarge the screenshot of ${look.host}`} onClick={() => onOpen([{ src, title: `Screenshot of ${look.host}` }], 0)}>
          <Img src={src} alt="" className="rv-shot" />
        </button>
      </figure>
      <div className="rv-measured">
        <span className="rv-dots" role="img" aria-label={`Measured colors: ${look.colors.join(", ")}`}>
          {look.colors.map((c, i) => <i key={`${c}-${i}`} title={c} style={{ background: c }} />)}
        </span>
        {fonts.length ? <span className="rv-meta">{fonts.join(", ")}</span> : null}
      </div>
    </div>
  );
}

/** A chip that opens what was read, in a new tab. */
function SourceChip({ href, children }: { href: string; children: string }) {
  return webUrl(href) ? (
    <a className="rv-tag rv-tag-link mono" href={href} target="_blank" rel="noopener noreferrer" title={href}>
      <span className="rv-tag-text">{children}</span>
    </a>
  ) : (
    <span className="rv-tag mono">{children}</span>
  );
}

/** A count, what it counts, and the first few of them as chips. */
function row(n: number, what: string, tags: React.ReactNode[], more: number) {
  return (
    <div className="rv-read-row">
      <span className="rv-read-n num">{n}</span>
      <span className="rv-read-what">{what}</span>
      <span className="rv-tags rv-tags-links">
        {tags}
        {more > 0 ? <span className="rv-tag rv-tag-more num">+{more}</span> : null}
      </span>
    </div>
  );
}

export function ReadFound({ read }: { read: Read }) {
  const pages = [...new Map(read.pages.map((u) => [pathOf(u), u])).entries()];
  const domains = [...new Map(read.outside.map((o) => [hostOf(o.url), o.url])).entries()];
  return (
    <div className="rv-found rv-read">
      {row(read.pages.length, read.pages.length === 1 ? "page of the site" : "pages of the site", pages.slice(0, 4).map(([path, url]) => <SourceChip key={path} href={url}>{path}</SourceChip>), pages.length - 4)}
      {row(read.outside.length, read.outside.length === 1 ? "outside source" : "outside sources", domains.slice(0, 4).map(([host, url]) => <SourceChip key={host} href={url}>{host}</SourceChip>), domains.length - 4)}
      {read.inside?.length
        ? row(read.inside.length, read.inside.length === 1 ? "own file (it wins over the site)" : "own files (they win over the site)", read.inside.slice(0, 3).map((name) => <span key={name} className="rv-tag mono">{name}</span>), read.inside.length - 3)
        : null}
    </div>
  );
}

/**
 * What the person's own sources gave: what was read, what was left out and why, and what came of it. While they are
 * read, a line that says what takes the time.
 */
export function SourcesFound({ answered, result, reading }: { answered?: Answered; result?: Sources; reading: boolean }) {
  if (!answered) return null;
  if (answered.optionId !== "use") return answered.auto ? <p className="rv-meta rv-found">Time ran out, so the build went on without your sources.</p> : null;
  if (!result) {
    return reading ? (
      <div className="rv-found">
        <p className="rv-meta">Reading what you added, then understanding the brand and the company once more.</p>
        <Skeleton kind="chips" />
      </div>
    ) : null;
  }
  const of = (as: Sources["read"][number]["as"]) => result.read.filter((r) => r.as === as);
  const chips = (items: Sources["read"]) => items.slice(0, 4).map((r, i) => (r.url ? <SourceChip key={i} href={r.url}>{r.name}</SourceChip> : <span key={i} className="rv-tag mono">{r.name}</span>));
  const [files, pages, sites] = [of("file"), of("content"), of("style")];
  // Said from what really happened, so it never contradicts the list of what was left out above it.
  const { brand, company } = result.again;
  const redone = brand && company ? "The brand and the company were" : brand ? "The brand was" : company ? "The company was" : null;
  const what = !result.read.length
    ? ["Nothing could be read, so the build goes on with the website alone."]
    : [
        redone ? `${redone} understood again with them, as shown above.` : null,
        sites.length ? "The style sites guide the taste choices next." : null,
        redone || sites.length ? null : "They could not be used this time, so the build goes on with the website alone.",
        files.length ? "Your files were deleted once they were read." : null,
      ];
  return (
    <div className="rv-found rv-read">
      {files.length ? row(files.length, files.length === 1 ? "file" : "files", chips(files), files.length - 4) : null}
      {pages.length ? row(pages.length, pages.length === 1 ? "page for content" : "pages for content", chips(pages), pages.length - 4) : null}
      {sites.length ? row(sites.length, sites.length === 1 ? "site for style" : "sites for style", chips(sites), sites.length - 4) : null}
      {result.failed.length ? (
        <ul className="rv-src-left" aria-label="Left out">
          {result.failed.map((f, i) => <li key={i}><b>{f.name}</b> {f.reason}</li>)}
        </ul>
      ) : null}
      <p className="rv-meta">{what.filter(Boolean).join(" ")}</p>
    </div>
  );
}

export function BrandFound({ brand }: { brand: Brand }) {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy(hex: string) {
    if (!(await copyText(hex))) return;
    setCopied(hex);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 1400);
  }
  return (
    <div className="rv-found">
      <blockquote className="rv-oneline">{brand.oneLine}</blockquote>
      <ul className="rv-swatches">
        {brand.colors.map((c, i) => (
          <li key={`${c.hex}-${c.role}-${i}`} className="rv-swatch-item" style={{ "--i": i } as React.CSSProperties}>
            <button type="button" className="rv-swatch-btn" onClick={() => void copy(c.hex)} aria-label={`Copy ${c.name}, ${c.hex}`}>
              <span className="rv-swatch" style={{ background: c.hex }} />
              <span className="rv-swatch-name">{c.name}</span>
              <span className="rv-swatch-hex mono" data-copied={copied === c.hex ? "" : undefined}>{copied === c.hex ? `Copied ${c.hex}` : c.hex}</span>
              <span className="rv-swatch-role">{c.role}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="vh" role="status">{copied ? `Copied ${copied}` : ""}</p>
      <p className="rv-meta">{[fontNames(brand.fonts).join(", "), brand.traits.join(", ").toLowerCase()].filter(Boolean).join(" · ")}</p>
      <p className="rv-counts num"><span><b>{brand.rules}</b> rules</span><span><b>{brand.audit}</b> audit findings</span></p>
    </div>
  );
}

export function CompanyFound({ company }: { company: Company }) {
  const stats: [number, string][] = [
    [company.products, company.products === 1 ? "product" : "products"],
    [company.customers, company.customers === 1 ? "named customer" : "named customers"],
    [company.competitors, company.competitors === 1 ? "competitor" : "competitors"],
    [company.openQuestions, company.openQuestions === 1 ? "open question" : "open questions"],
  ];
  return (
    <div className="rv-found">
      <p className="rv-what">{company.whatTheyDo}</p>
      <dl className="rv-stats">
        {stats.map(([n, label]) => (
          <div key={label}><dt>{label}</dt><dd className="num">{n}</dd></div>
        ))}
      </dl>
    </div>
  );
}

/** The characters by name; the pictures' titles show once, as the tiles of the next step. */
export function PlanFound({ plan }: { plan: Plan }) {
  return (
    <div className="rv-found">
      <p className="rv-plan">{plan.mascots.length ? <>Three characters to choose from: <b>{plan.mascots.join(", ")}</b></> : <>The company&apos;s own mascot, used as it is</>}</p>
      {plan.pictures.length ? <p className="rv-meta num">{plan.pictures.length} pictures of the company, drawn next</p> : null}
    </div>
  );
}

/** The drawn pictures, in the order of the tiles, for the large view. */
export function pictureItems(plan: Plan | undefined, visuals: Visual[], fileUrl: (p: string) => string, paper: string): LightItem[] {
  return drawTiles(plan?.pictures ?? [], visuals).flatMap(({ title, visual }) => (visual?.file ? [{ src: fileUrl(visual.file), title, paper }] : []));
}

export function DrawFound({ plan, visuals, fileUrl, paper, finished, onOpen }: { plan: Plan; visuals: Visual[]; fileUrl: (p: string) => string; paper: string; finished: boolean; onOpen: Open }) {
  const tiles = drawTiles(plan.pictures, visuals);
  const items = pictureItems(plan, visuals, fileUrl, paper);
  const drawn = tiles.filter((t) => t.visual?.file).length;
  const waiting = tiles.filter((t) => !t.visual).length;
  const line = drawn === tiles.length
    ? `All ${drawn} pictures drawn in the brand`
    : `${drawn} of ${tiles.length} pictures drawn${!finished && plan.mascots.length && waiting ? ", while you choose the mascot" : ""}`;
  let shown = -1;
  return (
    <div className="rv-found">
      <p className="rv-meta num">{line}</p>
      <ul className="rv-pictures" style={{ "--paper": paper } as React.CSSProperties}>
        {tiles.map(({ title, visual }, i) => {
          const index = visual?.file ? ++shown : -1;
          return (
            <li key={i} className="rv-picture">
              {visual?.file ? (
                <button type="button" className="rv-picture-btn" aria-label={`Enlarge: ${title}`} onClick={() => onOpen(items, index)}>
                  <Img src={fileUrl(visual.file)} alt="" className="rv-picture-img" />
                </button>
              ) : visual || finished ? (
                <span className="rv-picture-miss">Not drawn this time</span>
              ) : (
                <span className="rv-skel rv-picture-wait" aria-hidden />
              )}
              <span className="rv-picture-title">{title}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** The two files once written; while they are, an invitation to look through the pictures. */
export function GuideFound({ done, pictures, onOpen }: { done: boolean; pictures: LightItem[]; onOpen: Open }) {
  const files = (
    <div className="rv-tags" data-pending={done ? undefined : ""}>
      <span className="rv-tag mono">brand/guideline.md</span>
      <span className="rv-tag mono">brand/mascot-concept.md</span>
    </div>
  );
  if (done) return <div className="rv-found">{files}</div>;
  return (
    <div className="rv-found">
      {files}
      {pictures.length ? (
        <div className="rv-invite">
          <p className="rv-meta">Look through the pictures while the guideline is written.</p>
          <button type="button" className="rv-btn rv-btn-acc rv-btn-sm" onClick={() => onOpen(pictures, 0)}>Look through the pictures</button>
        </div>
      ) : null}
    </div>
  );
}

/** Three dots that breathe while a step works. */
export function Working() {
  return <span className="rv-working" aria-hidden><i /><i /><i /></span>;
}
