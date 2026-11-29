"use client";
import { useState, useSyncExternalStore } from "react";
import { maskLink, recallLink } from "@/lib/public-build.ts";

const noSubscribe = () => () => {};

// The clipboard API needs https; on plain http the old way still works. False when nothing was copied.
async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true, () => false);
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  return ok;
}

/** The one link that opens a private showroom. The server keeps only its hash, so this browser is where it lives. */
export function PrivateLink({ storageKey, variant = "card" }: { storageKey: string; variant?: "card" | "row" | "button" }) {
  const link = useSyncExternalStore(noSubscribe, () => recallLink(storageKey), () => null);
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!link) return null;

  async function copy() {
    const ok = await copyText(link!);
    setFailed(!ok);
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  if (variant === "button") {
    return <button type="button" className="btn btn-ghost text-[13px]" onClick={() => void copy()}>{copied ? "Copied" : failed ? "Could not copy" : "Copy private link"}</button>;
  }
  const lock = <svg viewBox="0 0 16 16" aria-hidden><rect x="3" y="7" width="10" height="7" rx="2" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>;
  // The row and the card live on the build page; their look comes from src/app/run/run.css.
  if (variant === "row") {
    return (
      <div className="rv-link rv-link-row">
        {lock}
        <div className="rv-link-row-text">
          <p className="rv-link-title">Your private link</p>
          <p className="rv-link-text">Only this link opens your showroom. Keep it now.</p>
        </div>
        <button type="button" className="rv-btn rv-btn-ghost rv-btn-sm" onClick={() => void copy()}>{copied ? "Copied" : "Copy link"}</button>
        {failed ? <p className="rv-link-url mono select-all">{link}</p> : null}
      </div>
    );
  }
  return (
    <div className="rv-link">
      <div className="rv-link-head">
        {lock}
        <p className="rv-link-title">Your private showroom</p>
      </div>
      <p className="rv-link-text">Only this link opens it, on any device. Nothing is sent to you, so keep it now.</p>
      {/* The key stays off the screen; only when copying fails does the full link appear, to keep by hand. */}
      <p className={`rv-link-url mono${failed ? " select-all" : ""}`}>{failed ? link : maskLink(link)}</p>
      <button type="button" className="rv-btn rv-btn-ghost" onClick={() => void copy()}>{copied ? "Copied" : "Copy link"}</button>
    </div>
  );
}
