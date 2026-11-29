"use client";
// /run/preview: a real brand's build replayed through the same RunView, for development and review.
import { useEffect, useMemo, useState } from "react";
import type { Stage } from "@/lib/pipeline.ts";
import type { ReplayScript } from "@/lib/run-fixture.ts";
import { linkKeyFor } from "@/lib/private-link.ts";
import { rememberLink } from "@/lib/public-build.ts";
import { RunView } from "../RunView.tsx";
import { replayFeed } from "./replay.ts";

const RUN_ID = "preview";

type Props = { script: ReplayScript; hosts: string[]; speed: number; fail?: Stage | "lost"; auto: boolean; link: boolean; open: boolean };

export function RunPreview({ script, hosts, speed, fail, auto, link, open }: Props) {
  const [round, setRound] = useState(0);
  const [ready, setReady] = useState(false);

  // The private link card needs a link in this browser before it renders; this one is made up and opens nothing private.
  useEffect(() => {
    const key = linkKeyFor.run(RUN_ID);
    if (link) rememberLink([key], `${window.location.origin}/b/${script.host}?key=preview-only`);
    else {
      try {
        localStorage.removeItem(key);
      } catch {
        // storage is off; nothing was kept there
      }
    }
    setReady(true);
  }, [link, script.host]);

  // Questions wait as long as in a visitor's run; when nobody answers, the first one passes sooner and the rest are decided at once.
  const feed = useMemo(() => (ready ? replayFeed(script, { speed, fail, waitMs: auto ? 20_000 : undefined }) : null), [ready, script, speed, fail, auto, round]);

  const params = { host: script.host, speed: String(speed), fail: fail ?? "", auto: auto ? "1" : "", link: link ? "1" : "", open: open ? "1" : "" };
  const href = (change: Partial<typeof params>) => {
    const q = new URLSearchParams(Object.entries({ ...params, ...change }).filter(([, v]) => v));
    return `/run/preview?${q}`;
  };
  const opt = (label: string, change: Partial<typeof params>, on: boolean) => (
    <a key={label} href={href(change)} aria-current={on ? "true" : undefined}>{label}</a>
  );

  return (
    <>
      <nav className="rv-dev" aria-label="Preview controls">
        <b>Preview</b>
        <span>{script.host}, replayed, no model is called</span>
        <span className="rv-dev-group">
          {[1, 4, 10, 30].map((s) => opt(`${s}×`, { speed: String(s) }, s === speed))}
        </span>
        <span className="rv-dev-group">
          {hosts.map((h) => opt(h, { host: h }, h === script.host))}
        </span>
        <span className="rv-dev-group">
          {opt("Normal", { fail: "", auto: "" }, !fail && !auto)}
          {opt("Fails at the brand", { fail: "brand" }, fail === "brand")}
          {opt("Connection lost", { fail: "lost" }, fail === "lost")}
          {opt("Nobody answers", { auto: auto ? "" : "1" }, auto)}
          {opt("Private link", { link: link ? "" : "1" }, link)}
          {opt("Opens the showroom", { open: open ? "" : "1" }, open)}
        </span>
        <button type="button" onClick={() => setRound((r) => r + 1)}>Restart</button>
      </nav>
      {feed ? <RunView key={round} id={RUN_ID} feed={feed} autoOpen={open} hasLink={link} /> : null}
    </>
  );
}
