"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Comment } from "@/lib/comments.ts";

type Draft = { section: string; x: number; y: number };

/** The list with this comment in it once: replaced where its id already is, added at the end otherwise. */
const withComment = (list: Comment[], c: Comment) => (list.some((x) => x.id === c.id) ? list.map((x) => (x.id === c.id ? c : x)) : [...list, c]);

/**
 * The owner points at any part of the showroom and says what is off. Each note can become a correction
 * (a new brand version) or be resolved. Parts of the page carry data-comment-section with their name.
 */
export function CommentLayer({ host, initial }: { host: string; initial: Comment[] }) {
  const router = useRouter();
  const [comments, setComments] = useState(initial);
  const [pointing, setPointing] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [text, setText] = useState("");
  const [panel, setPanel] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sections, setSections] = useState<HTMLElement[]>([]);
  const area = useRef<HTMLTextAreaElement>(null);
  // Counts changes and reloads: a reload's answer is kept only if nothing changed or reloaded after it started.
  const changes = useRef(0);

  // The sections exist once the page is in the DOM; pins are portaled into them.
  useEffect(() => {
    setSections([...document.querySelectorAll<HTMLElement>("[data-comment-section]")]);
  }, []);

  const change = useCallback((next: (list: Comment[]) => Comment[]) => {
    changes.current++;
    setComments(next);
  }, []);

  // Agents propose over MCP and the inspector hands drafts over while the page is open, so `initial` goes stale.
  const reload = useCallback(async () => {
    const mine = ++changes.current;
    const res = await fetch(`/api/brands/${host}/comments`, { cache: "no-store" }).catch(() => null);
    const answer = res?.ok ? ((await res.json().catch(() => null)) as { comments?: Comment[] } | null) : null;
    if (answer?.comments && mine === changes.current) setComments(answer.comments);
  }, [host]);

  useEffect(() => {
    if (panel) void reload();
  }, [panel, reload]);

  // The owner comes back from the agent's window to this tab: the agent's proposal is there without a reload.
  useEffect(() => {
    const onFocus = () => void reload();
    const onVisible = () => {
      if (document.visibilityState === "visible") void reload();
    };
    // The inspector's hand-off: shown at once, with the panel open on Apply.
    const onHandoff = (e: Event) => {
      const c = (e as CustomEvent<Comment>).detail;
      if (c?.id) change((list) => withComment(list, c));
      setPanel(true);
      void reload();
    };
    // An agent can propose from a background job while the owner keeps watching this tab: no focus or visibility event comes.
    const poll = window.setInterval(() => {
      if (document.visibilityState === "visible") void reload();
    }, 15_000);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("inherit:comment", onHandoff);
    return () => {
      window.clearInterval(poll);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("inherit:comment", onHandoff);
    };
  }, [change, reload]);

  // Pointing mode: the next click on a part of the page opens the note there instead of doing anything else.
  useEffect(() => {
    if (!pointing) return;
    document.body.classList.add("commenting");
    const onClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest<HTMLElement>("[data-comment-section]");
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      // Next to the click, but never under the dock at the bottom or off the right edge.
      const x = Math.min(e.clientX, window.innerWidth - 336);
      const y = Math.min(e.clientY + 8, window.innerHeight - 300);
      setDraft({ section: target.dataset.commentSection!, x: Math.max(16, x), y: Math.max(72, y) });
      setPointing(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPointing(false);
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("commenting");
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [pointing]);

  useEffect(() => {
    if (draft) area.current?.focus();
  }, [draft]);

  async function send(body: Record<string, string>): Promise<{ comment?: Comment; version?: string; error?: string } | null> {
    setError(null);
    const res = await fetch(`/api/brands/${host}/comments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const answer = (await res.json().catch(() => ({}))) as { comment?: Comment; version?: string; error?: string };
    if (!res.ok) {
      setError(answer.error ?? "That did not work.");
      return null;
    }
    return answer;
  }

  async function add() {
    // Cmd+Enter lands here too, so it waits for the same busy state as the Add button.
    if (!draft || !text.trim() || busy === "new") return;
    setBusy("new");
    const answer = await send({ action: "add", section: draft.section, text });
    setBusy(null);
    if (!answer?.comment) return;
    change((c) => withComment(c, answer.comment!));
    setDraft(null);
    setText("");
  }

  async function act(id: string, action: "apply" | "resolve") {
    setBusy(id);
    const answer = await send({ action, id });
    setBusy(null);
    if (!answer?.comment) return;
    change((c) => c.map((x) => (x.id === id ? answer.comment! : x)));
    if (action === "apply") {
      router.refresh();
      // The refreshed page brings a new `initial`, which state ignores; the list comes from the server instead.
      void reload();
    }
  }

  const open = comments.filter((c) => c.status === "open");
  const done = comments.filter((c) => c.status !== "open");
  // An agent's proposal waits for the owner like any note; the label says it did not come from a person.
  const proposed = (c: Comment) =>
    c.author?.kind === "agent" ? <> · <span className="muted">Proposed by an agent{c.author.name ? ` (${c.author.name})` : ""}</span></> : null;

  return (
    <>
      {sections.map((el) => {
        const here = open.filter((c) => c.section === el.dataset.commentSection);
        if (!here.length) return null;
        return createPortal(
          <button type="button" className="comment-pin" onClick={() => setPanel(true)} aria-label={`${here.length} open comment${here.length > 1 ? "s" : ""} on ${el.dataset.commentSection}`}>
            {here.length}
          </button>,
          el,
          el.dataset.commentSection,
        );
      })}

      {pointing ? <p className="comment-hint card" role="status">Click the part of the page you mean. Esc to stop.</p> : null}

      <div className="comment-dock">
        <button type="button" className="btn btn-primary" onClick={() => { setDraft(null); setPointing((p) => !p); }} aria-pressed={pointing}>
          {pointing ? "Stop pointing" : "Comment"}
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setPanel((p) => !p)} aria-expanded={panel}>
          {open.length ? `${open.length} open` : "Comments"}
        </button>
      </div>

      {draft ? (
        <div className="comment-pop card rise" style={{ left: draft.x, top: draft.y }} role="dialog" aria-label={`Comment on ${draft.section}`}>
          <p className="text-[12px] faint">On {draft.section}</p>
          <textarea ref={area} value={text} onChange={(e) => setText(e.target.value)} maxLength={400} rows={3} className="comment-text"
            placeholder="What is off here? e.g. the accent is too loud"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void add();
              if (e.key === "Escape") setDraft(null);
            }} />
          {error ? <p className="text-[12px]" role="alert" style={{ color: "var(--crit)" }}>{error}</p> : null}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-ghost" onClick={() => setDraft(null)}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={() => void add()} disabled={busy === "new" || !text.trim()}>
              {busy === "new" ? <span className="spinner" aria-hidden /> : null}Add
            </button>
          </div>
        </div>
      ) : null}

      {panel ? (
        <aside className="comment-panel card rise" aria-label="Comments">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-[650]">Comments</h2>
            <button type="button" className="btn btn-ghost" onClick={() => setPanel(false)}>Close</button>
          </div>
          <p className="text-[12px] faint mt-1 leading-[1.5]">Apply turns a comment into a correction: a new version of the brand, which every agent reads from then on.</p>
          {error && !draft ? <p className="text-[12px] mt-2" role="alert" style={{ color: "var(--crit)" }}>{error}</p> : null}
          <ul className="mt-4 flex flex-col gap-3">
            {open.map((c) => (
              <li key={c.id} className="hair pt-3 first:border-t-0 first:pt-0">
                <p className="text-[12px] faint">{c.section}{proposed(c)}</p>
                <p className="text-[14px] mt-1">{c.text}</p>
                <div className="flex gap-2 mt-2">
                  <button type="button" className="btn btn-primary" onClick={() => void act(c.id, "apply")} disabled={busy !== null}>
                    {busy === c.id ? <span className="spinner" aria-hidden /> : null}Apply as correction
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => void act(c.id, "resolve")} disabled={busy !== null}>Resolve</button>
                </div>
              </li>
            ))}
            {!open.length ? <li className="text-[13px] muted">No open comments. Use Comment and click any part of the page.</li> : null}
            {done.map((c) => (
              <li key={c.id} className="hair pt-3">
                <p className="text-[12px] faint">{c.section} · {c.status === "applied" ? `applied in v${c.version}` : "resolved"}{proposed(c)}</p>
                <p className="text-[13px] muted mt-1">{c.text}</p>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </>
  );
}
