"use client";
// The question for the person's own sources: files and reference pages only they have, for this build alone.
// Files go up one by one as they are added; the pages go with the answer. Everything is optional.
import { useCallback, useEffect, useRef, useState } from "react";
import type { Question } from "@/lib/pipeline.ts";
import { ACCEPT, MAX_FILES, MAX_URLS, REFUSED, refusedBefore, webAddress } from "@/lib/sources/rules.ts";
import type { SourceUrl } from "@/lib/sources/rules.ts";
import { SEND_FAILED } from "./live-feed.ts";
import type { Deadline, RunFeed, UploadedFile } from "./model.ts";
import { TimeBar, TimeLine } from "./TimeLeft.tsx";

type Chip = { key: string; name: string; size: number; state: "uploading" | "ready" | "failed"; reason?: string; id?: string };
/** `as` stays empty until the person says what the page is for: a style site read as facts would win over the website. */
type Row = { key: string; url: string; as: SourceUrl["as"] | null };

const UPLOAD_FAILED = "Could not upload. Check the connection and try again.";
const INTEGRATIONS = ["Notion", "Figma"];

const sizeOf = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);
const badgeOf = (name: string) => (/\.([a-z0-9]{1,4})$/i.exec(name)?.[1] ?? "file").toUpperCase();
const hasFiles = (e: React.DragEvent) => e.dataTransfer.types.includes("Files");

/** A feed call that never throws: whatever goes wrong comes back as a line for the person. */
async function safely<T>(call: () => Promise<T>, failed: T): Promise<T> {
  try {
    return await call();
  } catch {
    return failed;
  }
}

function Cross() {
  return <svg viewBox="0 0 16 16" aria-hidden><path d="M4 4l8 8M12 4l-8 8" /></svg>;
}

export function SourcesChoice({ feed, question, deadline, runMs, questionRef }: {
  feed: RunFeed; question: Question; deadline?: Deadline; runMs: number; questionRef: (el: HTMLElement | null) => void;
}) {
  const [chips, setChips] = useState<Chip[]>([]);
  const [rows, setRows] = useState<Row[]>([{ key: "u0", url: "", as: null }]);
  const [over, setOver] = useState(false);
  const [sending, setSending] = useState<"use" | "skip" | null>(null);
  // Sent and taken, until the answer comes back on the stream.
  const [sent, setSent] = useState(false);
  // Rows say what is wrong with them only once the person tried to go on.
  const [tried, setTried] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const next = useRef(1);
  const box = useRef<HTMLFormElement | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  // One ref for the card and for the page's "Your turn", the same function on every render.
  const card = useCallback(
    (el: HTMLFormElement | null) => {
      box.current = el;
      questionRef(el);
    },
    [questionRef],
  );

  const locked = sending !== null || sent;
  const uploading = chips.some((c) => c.state === "uploading");
  const ready = chips.filter((c) => c.state === "ready");
  const pages = rows.flatMap((r) => {
    const url = webAddress(r.url);
    return url && r.as ? [{ url, as: r.as }] : [];
  });
  // "Use these" is ready once a file is ready or an address is valid; a page not marked yet is asked about then.
  const canUse = !locked && !uploading && (ready.length > 0 || rows.some((r) => webAddress(r.url)));
  const left = deadline ? Math.max(0, deadline.closesAt - runMs) : null;

  // A card that comes back (a reload, a second tab) shows what this build already holds: the list is the server's.
  useEffect(() => {
    let on = true;
    void safely(() => feed.files(), []).then((held) => {
      if (!on || !held.length) return;
      setChips((cs) => [...held.filter((f) => !cs.some((c) => c.id === f.id)).map((f): Chip => ({ key: `s-${f.id}`, name: f.name, size: f.size, state: "ready", id: f.id })), ...cs]);
    });
    return () => {
      on = false;
    };
  }, [feed]);

  async function upload(key: string, file: File) {
    const result = await safely<UploadedFile | { error: string }>(() => feed.upload(file), { error: UPLOAD_FAILED });
    setChips((cs) => {
      if ("error" in result) return cs.map((c) => (c.key === key ? { ...c, state: "failed", reason: result.error } : c));
      // The server's list may have brought this very file in already.
      if (cs.some((c) => c.id === result.id)) return cs.filter((c) => c.key !== key);
      return cs.map((c) => (c.key === key ? { ...c, state: "ready", id: result.id } : c));
    });
    setSaid("error" in result ? `${file.name} was not added. ${result.error}` : `${file.name} is ready.`);
  }

  // What cannot pass is told at once, by name and size: the wrong type, too large, one too many. Everything else goes
  // up and the server decides by its bytes.
  function add(files: File[]) {
    if (locked || !files.length) return;
    let room = MAX_FILES - chips.filter((c) => c.state !== "failed").length;
    const refused: Chip[] = [];
    const added = files.map((file): Chip => {
      const chip: Chip = { key: `f${next.current++}`, name: file.name, size: file.size, state: "failed" };
      const reason = refusedBefore(file) ?? (room <= 0 ? REFUSED.count : null);
      if (reason) {
        refused.push({ ...chip, reason });
        return { ...chip, reason };
      }
      room--;
      void upload(chip.key, file);
      return { ...chip, state: "uploading" };
    });
    setChips((cs) => [...cs, ...added]);
    setError(null);
    // The list is no live region: what is refused here is said out loud, like what the server refuses.
    if (refused.length === 1) setSaid(`${refused[0].name} was not added. ${refused[0].reason}`);
    else if (refused.length > 1) setSaid(`${refused.length} files were not added. ${[...new Set(refused.map((c) => c.reason))].join(" ")}`);
  }
  // A file dropped beside the drop zone would open in the tab and take the build page with it: the page takes it too.
  const addLatest = useRef(add);
  useEffect(() => {
    addLatest.current = add;
  });
  useEffect(() => {
    const files = (e: DragEvent) => Boolean(e.dataTransfer?.types.includes("Files"));
    const over = (e: DragEvent) => {
      if (files(e)) e.preventDefault();
    };
    const dropped = (e: DragEvent) => {
      // The drop zone handled it already.
      if (e.defaultPrevented || !files(e)) return;
      e.preventDefault();
      addLatest.current([...(e.dataTransfer?.files ?? [])]);
    };
    window.addEventListener("dragover", over);
    window.addEventListener("drop", dropped);
    return () => {
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", dropped);
    };
  }, []);

  // Taken out at once; should the server not let go of it, it comes back with the reason.
  async function drop(chip: Chip) {
    if (chip.state === "uploading" || locked) return;
    const at = chips.indexOf(chip);
    setChips((cs) => cs.filter((c) => c.key !== chip.key));
    setSaid(`${chip.name} removed.`);
    // Focus stays in the list: on the next file, or on the picker once the list is empty.
    requestAnimationFrame(() => {
      const buttons = box.current?.querySelectorAll<HTMLElement>(".rv-file-remove");
      (buttons?.[Math.min(at, buttons.length - 1)] ?? picker.current)?.focus();
    });
    if (chip.state !== "ready" || !chip.id) return;
    const id = chip.id;
    const failed = await safely(() => feed.remove(id), "Could not remove this file. Check the connection and try again.");
    if (!failed) return;
    setChips((cs) => [...cs.slice(0, at), chip, ...cs.slice(at)]);
    setError(failed);
  }

  // With "use", the files are the ones this card shows as ready: the build reads those and no others.
  async function answer(optionId: "use" | "skip", urls?: SourceUrl[], files?: string[]) {
    setSending(optionId);
    setError(null);
    const failed = await safely(() => feed.answer(question.id, optionId, undefined, urls, files), SEND_FAILED);
    setSending(null);
    if (failed) setError(failed);
    else setSent(true);
  }

  // "Use these" stays reachable while it cannot go yet, and then says why.
  function use() {
    if (locked) return;
    setTried(true);
    const bad = rows.findIndex((r) => r.url.trim() && !webAddress(r.url));
    const unmarked = rows.findIndex((r) => webAddress(r.url) && !r.as);
    if (uploading) setError("Wait until the files are uploaded.");
    else if (bad >= 0) {
      setError(null);
      urlInputs()[bad]?.focus();
    } else if (unmarked >= 0) {
      setError(null);
      box.current?.querySelectorAll<HTMLElement>(".rv-seg")[unmarked]?.querySelector<HTMLInputElement>(".rv-seg-input")?.focus();
    } else if (!canUse) setError("Add a file or a page first, or skip.");
    else void answer("use", pages, ready.flatMap((c) => (c.id ? [c.id] : [])));
  }

  const setRow = (key: string, change: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...change } : r)));
  const urlInputs = () => [...(box.current?.querySelectorAll<HTMLInputElement>(".rv-url-input") ?? [])];
  // A row that comes or goes takes the focus along, so it never drops to the page.
  const focusUrl = (i: number) => requestAnimationFrame(() => urlInputs()[i]?.focus());
  function addRow() {
    setRows((rs) => [...rs, { key: `u${next.current++}`, url: "", as: null }]);
    focusUrl(rows.length);
  }
  function removeRow(key: string, i: number) {
    setRows((rs) => rs.filter((x) => x.key !== key));
    setSaid(`Page ${i + 1} removed.`);
    focusUrl(Math.max(0, i - 1));
  }
  // Enter in a page field goes on, to what the page is for or to the next field: only the button answers.
  function onUrlKey(e: React.KeyboardEvent<HTMLInputElement>, row: Row, i: number) {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    e.preventDefault();
    const own = row.as ? null : e.currentTarget.closest(".rv-url-row")?.querySelector<HTMLInputElement>(".rv-seg-input");
    (own ?? urlInputs()[i + 1] ?? box.current?.querySelector<HTMLElement>(".rv-url-add") ?? box.current?.querySelector<HTMLElement>(".rv-src-use"))?.focus();
  }

  return (
    <div className="rv-found">
      <form
        ref={card}
        id="rv-question"
        className="rv-ask rv-src rv-in"
        aria-labelledby="rv-src-title"
        aria-describedby="rv-src-sub"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          use();
        }}
      >
        {deadline && left !== null ? <TimeBar left={left} wait={deadline.waitMs} /> : null}
        <div className="rv-ask-head">
          <h3 id="rv-src-title" className="rv-ask-title" tabIndex={-1}>{question.title}</h3>
        </div>
        <p id="rv-src-sub" className="rv-ask-sub">Files and pages only you have. They win over the website.</p>

        <label
          className="rv-drop"
          data-over={over ? "" : undefined}
          data-off={locked ? "" : undefined}
          onDragEnter={(e) => {
            if (!hasFiles(e)) return;
            e.preventDefault();
            setOver(true);
          }}
          onDragOver={(e) => {
            if (!hasFiles(e)) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = locked ? "none" : "copy";
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            add([...e.dataTransfer.files]);
          }}
        >
          <input
            ref={picker}
            type="file"
            multiple
            accept={ACCEPT.join(",")}
            className="rv-drop-input"
            disabled={locked}
            aria-label="Add files"
            aria-describedby="rv-drop-hint"
            onChange={(e) => {
              add([...(e.target.files ?? [])]);
              e.target.value = "";
            }}
          />
          <span className="rv-drop-icon" aria-hidden><svg viewBox="0 0 24 24"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M4.5 14.5V18a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-3.5" /></svg></span>
          <span className="rv-drop-title">
            <span className="rv-hint-fine">Drop files here or <u>choose them</u></span>
            <span className="rv-hint-touch"><u>Choose files</u></span>
          </span>
          <span id="rv-drop-hint" className="rv-drop-hint">PDF, Word (.docx), images, Markdown, text, CSS, JSON or YAML. Up to {MAX_FILES} files, 8 MB each, images 4 MB. Used for this build only, then deleted.</span>
        </label>

        {chips.length ? (
          <ul className="rv-files" aria-label="Your files">
            {chips.map((c) => (
              <li key={c.key} className="rv-file" data-state={c.state}>
                <span className="rv-file-type mono" aria-hidden>{badgeOf(c.name)}</span>
                <span className="rv-file-text">
                  <span className="rv-file-name" title={c.name}>{c.name}</span>
                  <span className="rv-file-meta num">{c.state === "uploading" ? "Uploading" : c.state === "failed" ? c.reason : `${sizeOf(c.size)}, ready`}</span>
                </span>
                {c.state === "uploading" ? <span className="rv-spinner" aria-hidden /> : null}
                <button
                  type="button"
                  className="rv-file-remove"
                  aria-label={`Remove ${c.name}`}
                  aria-disabled={c.state === "uploading" || locked || undefined}
                  onClick={() => void drop(c)}
                >
                  <Cross />
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <fieldset className="rv-urls" disabled={locked}>
          <legend className="rv-src-label">Reference pages</legend>
          <p className="rv-urls-hint" id="rv-urls-hint"><b>Style:</b> a site whose look you like. <b>Content:</b> a page with facts about the company, like a guideline or a press kit.</p>
          {rows.map((r, i) => {
            const bad = tried && r.url.trim() !== "" && !webAddress(r.url);
            const unmarked = tried && !bad && webAddress(r.url) !== null && !r.as;
            return (
              <div key={r.key} className="rv-url">
                <div className="rv-url-row">
                  <label className="rv-url-field">
                    <span className="vh">Page {i + 1}</span>
                    <input
                      className="rv-input rv-url-input"
                      type="url"
                      inputMode="url"
                      autoComplete="off"
                      spellCheck={false}
                      maxLength={300}
                      placeholder="acme.com/press"
                      value={r.url}
                      aria-invalid={bad || undefined}
                      aria-describedby={bad ? `rv-url-bad-${r.key}` : "rv-urls-hint"}
                      onChange={(e) => setRow(r.key, { url: e.target.value })}
                      onKeyDown={(e) => onUrlKey(e, r, i)}
                    />
                  </label>
                  <fieldset className="rv-seg">
                    <legend className="vh">Page {i + 1} is for</legend>
                    {(["style", "content"] as const).map((as) => (
                      <label key={as} className="rv-seg-opt" data-on={r.as === as ? "" : undefined}>
                        <input
                          type="radio"
                          className="rv-seg-input"
                          name={`rv-as-${r.key}`}
                          value={as}
                          checked={r.as === as}
                          aria-describedby={unmarked ? `rv-url-as-${r.key}` : undefined}
                          onChange={() => setRow(r.key, { as })}
                        />
                        {as === "style" ? "Style" : "Content"}
                      </label>
                    ))}
                  </fieldset>
                  {rows.length > 1 ? (
                    <button type="button" className="rv-btn rv-btn-ghost rv-btn-icon" aria-label={`Remove page ${i + 1}`} onClick={() => removeRow(r.key, i)}>
                      <Cross />
                    </button>
                  ) : null}
                </div>
                {bad ? <p id={`rv-url-bad-${r.key}`} className="rv-error-line">Enter a web address, like acme.com/press.</p> : null}
                {unmarked ? <p id={`rv-url-as-${r.key}`} className="rv-error-line">Choose Style or Content for this page.</p> : null}
              </div>
            );
          })}
          {rows.length < MAX_URLS ? (
            <button type="button" className="rv-btn rv-btn-ghost rv-btn-sm rv-url-add" onClick={addRow}>
              Add a page
            </button>
          ) : null}
        </fieldset>

        {/* Coming later, so nothing to press: a line of text, not buttons that do nothing. */}
        <div className="rv-int">
          <span className="rv-src-label" id="rv-int-title">Integrations</span>
          <ul className="rv-int-list" aria-labelledby="rv-int-title">
            {INTEGRATIONS.map((name) => (
              <li key={name} className="rv-int-item">
                {name}
                <span className="rv-tag rv-int-soon">Soon</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rv-src-actions">
          <button type="submit" className="rv-btn rv-btn-primary rv-src-use" aria-disabled={!canUse || undefined}>
            {sending === "use" ? <span className="rv-spinner" aria-hidden /> : null}
            Use these
          </button>
          <button type="button" className="rv-btn rv-btn-ghost" aria-disabled={locked || undefined} onClick={() => !locked && void answer("skip")}>
            {sending === "skip" ? <span className="rv-spinner" aria-hidden /> : null}
            Skip
          </button>
        </div>
        {left !== null ? <TimeLine left={left} act="to add them" then="the build goes on without them" ended="The build goes on now" /> : <p className="rv-meta">If you step away, the build goes on without them.</p>}
        {error ? <p role="alert" className="rv-error-line">{error}</p> : null}
        <p className="vh" role="status" aria-live="polite">{said}</p>
      </form>
    </div>
  );
}
