import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { RunPreview } from "@/components/run/RunPreview.tsx";
import { readOwner } from "@/lib/owners.ts";
import { validHost } from "@/lib/paths.ts";
import type { Stage } from "@/lib/pipeline.ts";
import { fixtureHosts, loadFixture } from "@/lib/run-fixture.ts";
import "../run.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Build preview · inherit.", icons: { icon: [{ url: "/brand/favicon-32.png", sizes: "32x32" }, { url: "/brand/favicon-64.png", sizes: "64x64" }] } };

const STAGES: Stage[] = ["look", "read", "brand", "company", "sources", "taste", "plan", "choose", "draw", "guide"];

/**
 * Development only. A brand from data/context, replayed through the build page as if it were built now:
 * ?host=qontext.ai&speed=4, plus fail=<step>|lost, auto=1 (nobody answers), link=1 (private link card),
 * open=1 (the showroom opens at the end). Answering only moves the replay on; no model is called.
 */
export default async function RunPreviewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const sp = await searchParams;
  const one = (key: string) => (typeof sp[key] === "string" ? sp[key] : undefined);
  // A private brand stays private here too: only the admin replays it.
  const admin = (await headers()).get("x-inherit-admin") === "1";
  const all = await fixtureHosts();
  const hosts = (await Promise.all(all.map(async (h) => (admin || !(await readOwner(h)) ? h : null)))).filter((h): h is string => h !== null);
  const wanted = one("host");
  const host = wanted && validHost(wanted) && hosts.includes(wanted) ? wanted : hosts.includes("qontext.ai") ? "qontext.ai" : hosts[0];
  const script = host ? await loadFixture(host) : null;
  if (!script) return <p style={{ padding: 24 }}>No brand in data/context to replay.</p>;
  const fail = one("fail");
  return (
    <RunPreview
      script={script}
      hosts={hosts}
      speed={Math.min(50, Math.max(0.25, Number(one("speed")) || 4))}
      fail={fail === "lost" || STAGES.includes(fail as Stage) ? (fail as Stage | "lost") : undefined}
      auto={one("auto") === "1"}
      link={one("link") === "1"}
      open={one("open") === "1"}
    />
  );
}
