import type { Metadata } from "next";
import { RunView } from "@/components/RunView.tsx";
import { getRun } from "@/lib/runs.ts";
import "../run.css";

// The app has no favicon.ico; this page names inherit's mark, so the browser does not ask for a missing one.
export const metadata: Metadata = { title: "Building a brand · inherit.", icons: { icon: [{ url: "/brand/favicon-32.png", sizes: "32x32" }, { url: "/brand/favicon-64.png", sizes: "64x64" }] } };

export default async function RunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const run = getRun(id);
  // How long the run has been going, not when it started: the browser's clock may differ from the server's.
  // A visitor's run has a private link, and the page keeps room for it until the browser has read it.
  return <RunView id={id} elapsedMs={run ? Date.now() - run.startedAt : undefined} hasLink={Boolean(run?.tokenHash)} />;
}
