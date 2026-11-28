import { ThemeToggle } from "@/components/ThemeToggle.tsx";

export const metadata = { title: "Private showroom · inherit." };

/** What anyone without the owner's link sees for a private brand: nothing about the brand itself. */
export default function PrivatePage() {
  return (
    <>
      <header className="bar">
        <a href="/" className="wordmark">inherit.</a>
        <div className="ml-auto"><ThemeToggle /></div>
      </header>
      <main className="mx-auto max-w-[520px] px-6 py-24">
        <h1 className="text-[28px] font-[650] tracking-[-0.02em]">This showroom is private.</h1>
        <p className="muted mt-3 text-[15px] leading-[1.55]">It opens with the link its owner received when the brand was built. If that is you, open the link from your own browser or device.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a className="btn btn-primary" href="/">Build your own brand</a>
          <a className="btn btn-ghost" href="/start">See the demo brands</a>
        </div>
      </main>
    </>
  );
}
