/** Where the owner has a control, a visitor reads what it does and how to get a showroom of their own. */
export function Reserved({ host, children }: { host: string; children: React.ReactNode }) {
  return (
    <div className="b-card p-4 flex flex-col sm:flex-row sm:items-center gap-3">
      <p className="text-[14px] flex-1 leading-[1.5]">{children}</p>
      <div className="flex items-center gap-4 shrink-0">
        <a className="b-btn" href="/start">Build your own</a>
        <a className="b-link text-[13px]" href={`/access?next=${encodeURIComponent(`/b/${host}`)}`}>I have a code</a>
      </div>
    </div>
  );
}
