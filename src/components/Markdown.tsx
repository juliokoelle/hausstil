// A small, safe Markdown renderer for the generated repository: headings, paragraphs,
// lists, quotes, tables, links, bold and code. It builds React elements; no HTML is injected.
import type { ReactNode } from "react";

function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(re)) {
    if (m.index! > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const k = `${key}-${i++}`;
    if (t.startsWith("**")) out.push(<strong key={k}>{t.slice(2, -2)}</strong>);
    else if (t.startsWith("`")) out.push(<code key={k} className="mono text-[0.9em] px-1 rounded bg-[color-mix(in_srgb,currentColor_8%,transparent)]">{t.slice(1, -1)}</code>);
    else if (t.startsWith("_")) out.push(<em key={k}>{t.slice(1, -1)}</em>);
    else {
      const [, label, href] = t.match(/\[([^\]]+)\]\(([^)]+)\)/)!;
      out.push(/^https?:\/\//.test(href) ? <a key={k} href={href} target="_blank" rel="noopener noreferrer" className="b-link">{label}</a> : <span key={k} className="underline">{label}</span>);
    }
    last = m.index! + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r/g, "").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("---") && i === 0) {
      // front matter: show as a code block
      const end = lines.indexOf("---", 1);
      blocks.push(<pre key={k++} className="mono text-[12px] b-card p-3 overflow-x-auto">{lines.slice(0, end + 1).join("\n")}</pre>);
      i = end + 1;
      continue;
    }
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      const size = h[1].length === 1 ? "text-[22px]" : h[1].length === 2 ? "text-[17px]" : "text-[15px]";
      blocks.push(<p key={k++} className={`${size} font-[650] mt-5 mb-2`}>{inline(h[2], `h${k}`)}</p>);
      i++;
      continue;
    }
    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        if (!/^\|[\s|:-]+\|$/.test(lines[i])) rows.push(lines[i].slice(1, -1).split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|")));
        i++;
      }
      const [head, ...body] = rows;
      blocks.push(
        <div key={k++} className="overflow-x-auto my-3">
          <table className="w-full text-[13px] border-collapse">
            <thead><tr>{head.map((c, j) => <th key={j} className="text-left font-[600] py-2 pr-4 border-b b-line">{inline(c, `th${k}${j}`)}</th>)}</tr></thead>
            <tbody>{body.map((r, ri) => <tr key={ri}>{r.map((c, j) => <td key={j} className="py-2 pr-4 align-top border-b b-line">{inline(c, `td${k}${ri}${j}`)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s+/, ""));
      blocks.push(<ul key={k++} className="list-disc pl-5 my-2 flex flex-col gap-1">{items.map((it, j) => <li key={j}>{inline(it, `li${k}${j}`)}</li>)}</ul>);
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+\.\s+/, ""));
      blocks.push(<ol key={k++} className="list-decimal pl-5 my-2 flex flex-col gap-1">{items.map((it, j) => <li key={j}>{inline(it, `ol${k}${j}`)}</li>)}</ol>);
      continue;
    }
    if (line.startsWith(">")) {
      blocks.push(<blockquote key={k++} className="border-l-2 b-line pl-3 my-2 b-muted">{inline(line.replace(/^>\s?/, ""), `q${k}`)}</blockquote>);
      i++;
      continue;
    }
    if (line.trim()) blocks.push(<p key={k++} className="my-2 max-w-[70ch]">{inline(line, `p${k}`)}</p>);
    i++;
  }
  return <div className="text-[14px] leading-[1.6]">{blocks}</div>;
}
