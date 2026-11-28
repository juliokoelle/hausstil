"use client";
import { useState, useSyncExternalStore } from "react";

/** Where this browser keeps the link with the key: by run while the brand builds, by brand afterwards. */
export const linkKeyFor = {
  run: (id: string) => `inherit_link_run_${id}`,
  brand: (host: string) => `inherit_link_${host}`,
};

const noSubscribe = () => () => {};

// The clipboard API needs https; on plain http the old way still works.
function copyText(text: string): boolean {
  if (navigator.clipboard && window.isSecureContext) {
    void navigator.clipboard.writeText(text);
    return true;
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
  const link = useSyncExternalStore(noSubscribe, () => localStorage.getItem(storageKey), () => null);
  const [copied, setCopied] = useState(false);
  if (!link) return null;

  function copy() {
    if (!copyText(link!)) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  if (variant === "button") {
    return <button type="button" className="btn btn-ghost text-[13px]" onClick={copy}>{copied ? "Copied" : "Copy private link"}</button>;
  }
  return (
    <div className="card p-4 mt-6">
      <p className="text-[14px] font-[600]">Your private showroom</p>
      <p className="text-[13px] muted mt-1 leading-[1.5]">Only this link opens it, on any device. Nothing is sent to you, so keep it now.</p>
      <p className="mono text-[12px] mt-3 break-all select-all">{link}</p>
      <button type="button" className="btn btn-ghost mt-3 w-full" onClick={copy}>{copied ? "Copied" : "Copy link"}</button>
    </div>
  );
}
