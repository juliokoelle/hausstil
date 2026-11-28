"use client";
import { useEffect, useMemo, useState } from "react";
import { Markdown } from "@/components/Markdown.tsx";

const ORDER = ["README.md", "company/", "brand/", "skills/", "sources.md", "open-questions.md"];

/** The context repository the way an agent sees it: folders of Markdown, every fact with its source. */
export function RepoBrowser({ host, files }: { host: string; files: string[] }) {
  const sorted = useMemo(
    () => [...files].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)),
    [files],
  );
  const [current, setCurrent] = useState(sorted[0] ?? "README.md");
  const [text, setText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let live = true;
    setText(null);
    fetch(`/api/brands/${host}/file?path=${encodeURIComponent(current)}`)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((t) => live && setText(t))
      .catch(() => live && setText("_Could not load this file._"));
    return () => {
      live = false;
    };
  }, [host, current]);

  async function copySkill() {
    const res = await fetch(`/api/brands/${host}/file?path=${encodeURIComponent("skills/on-brand/SKILL.md")}`);
    await navigator.clipboard.writeText(await res.text());
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  let lastDir = "";
  return (
    <div className="b-card grid grid-cols-1 md:grid-cols-[240px_1fr] min-h-[520px] overflow-hidden">
      <nav aria-label="Repository files" className="border-b md:border-b-0 md:border-r b-line p-3 text-[13px]">
        <ul className="flex flex-col">
          {sorted.map((f) => {
            const dir = f.includes("/") ? f.slice(0, f.lastIndexOf("/") + 1) : "";
            const showDir = dir && dir !== lastDir;
            lastDir = dir;
            return (
              <li key={f}>
                {showDir ? <div className="b-muted mt-3 mb-1 px-2">{dir}</div> : null}
                <button type="button" onClick={() => setCurrent(f)} aria-current={current === f}
                  className={`w-full text-left px-2 py-[6px] rounded-[6px] ${dir ? "pl-4" : ""} ${current === f ? "font-[600] bg-[color-mix(in_srgb,var(--b-text)_7%,transparent)]" : "b-muted hover:text-[var(--b-text)]"}`}>
                  {f.slice(dir.length)}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="p-6 min-w-0">
        <div className="flex items-center gap-3 mb-2">
          <span className="mono text-[12px] b-muted">{current}</span>
          <button type="button" className="b-btn ml-auto text-[13px]" onClick={() => void copySkill()}>
            {copied ? "Copied" : "Use in agent: copy skill"}
          </button>
        </div>
        {text === null ? <div className="skeleton h-40" /> : <Markdown source={text} />}
      </div>
    </div>
  );
}

function rank(file: string): number {
  const i = ORDER.findIndex((o) => (o.endsWith("/") ? file.startsWith(o) : file === o));
  return i === -1 ? 99 : i;
}
