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
export function PrivateLink({ storageKey, variant = "card" }: { storageKey: string; variant?: "card" | "button" }) {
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
  return (
    <div className="card p-4 mt-6">
      <p className="text-[14px] font-[600]">Your private showroom</p>
      <p className="text-[13px] muted mt-1 leading-[1.5]">Only this link opens it, on any device. Nothing is sent to you, so keep it now.</p>
      {/* The key stays off the screen; only when copying fails does the full link appear, to keep by hand. */}
      <p className={`mono text-[12px] mt-3 break-all${failed ? " select-all" : ""}`}>{failed ? link : maskLink(link)}</p>
      <button type="button" className="btn btn-ghost mt-3 w-full" onClick={() => void copy()}>{copied ? "Copied" : "Copy link"}</button>
    </div>
  );
}
