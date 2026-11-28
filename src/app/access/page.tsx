import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle.tsx";
import { AccessForm } from "@/components/AccessForm.tsx";

export default async function AccessPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  // Only paths on this site, never another origin.
  const back = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  return (
    <>
      <header className="bar">
        <Link href="/" className="wordmark">inherit.</Link>
        <div className="ml-auto"><ThemeToggle /></div>
      </header>
      <main className="mx-auto max-w-[440px] px-6 py-24">
        <h1 className="text-[28px] font-[650] tracking-[-0.02em]">Access code</h1>
        <p className="muted mt-3 text-[15px]">Everyone can look around. Building a brand, correcting it and rendering characters call paid models, so they need the code.</p>
        <AccessForm next={back} />
      </main>
    </>
  );
}
