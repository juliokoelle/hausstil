"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** When the guideline is missing or older than the brand, write it again and reload the page with it. */
export function GuidelineRefresh({ host, version, missing }: { host: string; version: string; missing: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<"working" | "done" | "failed">("working");
  useEffect(() => {
    let live = true;
    fetch(`/api/brands/${host}/guideline?v=${encodeURIComponent(version)}`, { cache: "no-store" })
      .then((res) => {
        if (!live) return;
        // Done either way: a refreshed page without the new guideline (no budget left) must not keep spinning.
        if (res.ok) {
          setState("done");
          router.refresh();
        } else setState("failed");
      })
      .catch(() => live && setState("failed"));
    return () => { live = false; };
  }, [host, version, router]);
  if (state === "done") return null;
  if (state === "failed") return missing ? <p className="text-[13px] b-muted mt-10">The full guideline is written the first time someone with access opens this page.</p> : null;
  return (
    <p className="text-[13px] b-muted mt-10 flex items-center gap-2" role="status">
      <span className="spinner" aria-hidden />
      {missing ? "Writing the full guideline and mascot concept, about a minute" : `Updating the guideline for v${version}`}
    </p>
  );
}
