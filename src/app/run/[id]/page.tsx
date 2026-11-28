import { RunView } from "@/components/RunView.tsx";
import { ThemeToggle } from "@/components/ThemeToggle.tsx";
import { getRun } from "@/lib/runs.ts";

export default async function RunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <header className="bar">
        <a href="/" className="wordmark">inherit.</a>
        <span className="faint text-[13px]">Building a brand</span>
        <div className="ml-auto"><ThemeToggle /></div>
      </header>
      <main className="mx-auto max-w-[1180px] px-6 py-10">
        <RunView id={id} startedAt={getRun(id)?.startedAt} />
      </main>
    </>
  );
}
