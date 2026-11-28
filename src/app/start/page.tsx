import Link from "next/link";
import { headers } from "next/headers";
import { listRepos } from "@/lib/repo.ts";
import { readOwner } from "@/lib/owners.ts";
import { startUrl } from "@/lib/public-build.ts";
import { UrlForm } from "@/components/UrlForm.tsx";
import { ThemeToggle } from "@/components/ThemeToggle.tsx";

export const dynamic = "force-dynamic";

const STEPS = [
  ["Look", "A browser visits the site and measures colors, type, spacing and motion."],
  ["Read", "Tavily reads the company's own pages and what others write about it."],
  ["Understand", "Gemini writes the brand system and the company context, every fact with its source."],
  ["Draw", "Gemini renders the characters, F13 draws pictures of the company in the brand."],
];

export default async function Home({ searchParams }: { searchParams: Promise<{ url?: string }> }) {
  const admin = (await headers()).get("x-inherit-admin") === "1";
  // The front page sends visitors here with the url they typed (/start?url=), so the dialog can ask for their name.
  const url = startUrl((await searchParams).url);
  // Private showrooms are never listed; only the admin sees every brand.
  const all = await listRepos();
  const repos = admin ? all : (await Promise.all(all.map(async (r) => ((await readOwner(r.host)) ? null : r)))).filter((r) => r !== null);
  return (
    <>
      <header className="bar">
        <span className="wordmark">inherit.</span>
        <span className="faint text-[13px]">Your brand, inherited by every agent</span>
        <div className="ml-auto"><ThemeToggle /></div>
      </header>
      <main className="mx-auto max-w-[880px] px-6 pb-24">
        <section className="pt-20 pb-14 rise">
          <h1 className="text-[44px] leading-[1.05] font-[650] max-w-[16ch]">Every agent. Your identity.</h1>
          <p className="mt-5 text-[17px] muted max-w-[60ch] leading-[1.55]">
            Paste your company&apos;s URL. inherit reads the website and what the world writes about it, then builds your brand system and context:
            guideline, audit, voice, mascot and pictures of the company. Agents read it through MCP or a skill file.
          </p>
          <div className="mt-10 max-w-[620px]"><UrlForm admin={admin} initialUrl={url} /></div>
        </section>

        <ol className="grid grid-cols-1 sm:grid-cols-4 gap-6 py-10 hair">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="flex flex-col gap-2">
              <span className="mono text-[12px] faint">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-[650]">{title}</span>
              <span className="text-[13px] muted leading-[1.5]">{text}</span>
            </li>
          ))}
        </ol>

        <section className="pt-10">
          <div className="sh"><span className="n">01</span><h2>Built brands</h2><span className="note num">{repos.length}</span></div>
          {repos.length === 0 ? (
            <p className="muted">No brands yet. Paste a URL above to build the first one.</p>
          ) : (
            <ul className="flex flex-col">
              {repos.map((r) => (
                <li key={r.host} className="hair first:border-t-0">
                  <Link href={`/b/${r.host}`} className="flex items-center gap-4 py-4 group">
                    <span className="flex -space-x-1" aria-hidden>
                      {r.colors.slice(0, 5).map((c) => (
                        <span key={c} className="w-4 h-4 rounded-full border border-[var(--line-1)]" style={{ background: c }} />
                      ))}
                    </span>
                    <span className="font-[600]">{r.name}</span>
                    <span className="faint text-[13px] truncate hidden sm:inline">{r.oneLine}</span>
                    <span className="ml-auto mono text-[12px] faint">v{r.version}</span>
                    <span className="text-[13px] muted group-hover:text-[var(--ink-1)]">Open</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
