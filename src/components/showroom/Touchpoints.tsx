"use client";
import { useEffect, useState } from "react";
import type { Touchpoints as Copy } from "@/lib/touchpoints.ts";

type Taste = { axis: string; choice: string; label: string }[];

/** Three places the brand has to work. Layout from the tokens and the taste, copy from the voice. */
export function Touchpoints({ host, version, name, logoSrc, mascotSrc, taste }: { host: string; version: string; name: string; logoSrc?: string; mascotSrc?: string; taste: Taste }) {
  const [copy, setCopy] = useState<Copy | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setError(null);
    fetch(`/api/brands/${host}/touchpoints?v=${encodeURIComponent(version)}`, { cache: "no-store" })
      .then(async (res) => {
        const body = (await res.json()) as Copy & { error?: string };
        if (!res.ok) throw new Error(body.error ?? "The touchpoints could not be written.");
        if (live) setCopy(body);
      })
      .catch((e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [host, version, attempt]);

  const pick = (axis: string) => taste.find((t) => t.axis === axis)?.choice;
  const radius = pick("shape") === "a" ? "var(--b-radius-lg)" : pick("shape") === "b" ? "3px" : "var(--b-radius)";
  const vivid = pick("color") === "b";
  const pad = pick("density") === "b" ? 28 : 44;
  const weight = pick("tone") === "b" ? 750 : pick("tone") === "a" ? 550 : 650;
  const button = { background: "var(--b-action)", color: "var(--b-on-action)", borderRadius: radius, padding: "10px 18px", fontSize: 14, fontWeight: 600, display: "inline-block" } as const;
  const brandMark = (onAction = false) => logoSrc && !onAction
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={logoSrc} alt={`${name} logo`} className="h-6 w-auto self-start" />
    : <span className="text-[15px] font-[650]">{name}</span>;

  if (error) {
    return (
      <div className="b-card p-5 text-[14px]" role="alert">
        <p>{error}</p>
        <button type="button" className="b-btn mt-3" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
      </div>
    );
  }
  if (!copy) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" aria-busy="true" aria-label="Writing the touchpoints in the brand's voice">
        <div className="skeleton aspect-[16/7] lg:col-span-2" />
        <div className="skeleton aspect-square" />
        <div className="skeleton aspect-square" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-[13px] b-muted rise">
        Copy checked against the brand: <span className="font-[600]" style={{ color: copy.check.verdict === "on-brand" ? "var(--ok)" : copy.check.verdict === "fix" ? "var(--warn)" : "var(--b-text)" }}>{copy.check.verdict}</span>
        {copy.check.fit !== null ? <> · fit <span className="num">{copy.check.fit}</span></> : null}
        {taste.length ? <> · laid out with your taste: {taste.map((t) => t.label).join(", ").toLowerCase()}</> : null}
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Frame label="Landing hero" className="lg:col-span-2">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] items-center gap-8 min-h-[320px]" style={{ background: "var(--b-bg)", padding: pad }}>
            <div className="max-w-[560px]">
              {brandMark()}
              <p className="text-[13px] b-muted mt-8">{copy.hero.eyebrow}</p>
              <h3 className="mt-2 text-[40px] leading-[1.06] tracking-[-0.02em]" style={{ fontWeight: weight }}>{copy.hero.headline}</h3>
              <p className="mt-4 text-[16px] b-muted leading-[1.5]">{copy.hero.sub}</p>
              <span className="mt-6" style={button}>{copy.hero.cta}</span>
            </div>
            {mascotSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mascotSrc} alt="" className="mascot w-[220px] h-[220px] object-contain justify-self-center" />
            ) : null}
          </div>
        </Frame>

        <Frame label="Social post · 1:1">
          <div className="aspect-square flex flex-col" style={{ background: vivid ? "var(--b-action)" : "var(--b-surface)", color: vivid ? "var(--b-on-action)" : "var(--b-text)", padding: pad }}>
            <span className="text-[12px] opacity-75">{copy.social.tag}</span>
            <h3 className="mt-auto text-[32px] leading-[1.08] tracking-[-0.02em]" style={{ fontWeight: weight }}>{copy.social.headline}</h3>
            <p className="mt-3 text-[14px] leading-[1.5] opacity-85">{copy.social.body}</p>
            <div className="mt-6 flex items-end justify-between">
              {brandMark(vivid)}
              {mascotSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={mascotSrc} alt="" className="w-20 h-20 object-contain" />
              ) : null}
            </div>
          </div>
        </Frame>

        <Frame label="Email header · 600px">
          <div className="aspect-square flex flex-col" style={{ background: "var(--b-surface)" }}>
            <div className="px-5 py-3 border-b b-line text-[13px]">
              <p><span className="font-[600]">{name}</span> <span className="b-muted">· {copy.email.subject}</span></p>
              <p className="b-muted truncate">{copy.email.preheader}</p>
            </div>
            <div className="flex-1 flex flex-col" style={{ background: "var(--b-bg)", padding: pad - 8 }}>
              {brandMark()}
              <h3 className="mt-8 text-[26px] leading-[1.12] tracking-[-0.015em]" style={{ fontWeight: weight }}>{copy.email.headline}</h3>
              <p className="mt-3 text-[14px] b-muted leading-[1.55]">{copy.email.body}</p>
              <span className="mt-auto self-start" style={button}>{copy.email.cta}</span>
            </div>
          </div>
        </Frame>
      </div>
    </div>
  );
}

function Frame({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <figure className={`b-card overflow-hidden rise ${className}`}>
      {children}
      <figcaption className="px-4 py-2 text-[12px] b-muted border-t b-line">{label}</figcaption>
    </figure>
  );
}
