// Builds demo brands one after another through the running app, the way a careful person would answer:
// each taste pair goes to the side that fits how the company presents itself today (judged by Gemini from
// the screenshot and the brand), the mascot to the first finished figure. Figures are chosen later in the studio.
//   node --env-file=.env scripts/build-many.ts https://tavily.com https://aikido.dev ...
import { generate } from "../src/lib/gemini.ts";

const BASE = new URL(process.env.INHERIT_URL ?? "http://localhost:3010").origin;

type Option = { id: string; name: string; why: string; file: string | null };
type Question = { id: string; kind: "taste" | "mascot" | "sources"; title: string; options: Option[] };
type Event = { type: string; [k: string]: unknown };

async function start(url: string): Promise<string> {
  for (;;) {
    const res = await fetch(`${BASE}/api/runs`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
    const body = (await res.json()) as { id?: string; error?: string };
    if (res.ok && body.id) return body.id;
    if (res.status !== 409) throw new Error(body.error ?? `start failed (${res.status})`);
    await new Promise((r) => setTimeout(r, 20_000));
  }
}

async function screenshot(host: string): Promise<string | null> {
  const res = await fetch(`${BASE}/api/brands/${host}/file?path=screenshot.png`);
  return res.ok ? Buffer.from(await res.arrayBuffer()).toString("base64") : null;
}

async function judge(q: Question, brand: Event | undefined, shot: string | null): Promise<string> {
  const [a, b] = q.options;
  const text = `Company: ${String(brand?.name ?? "")}. ${String(brand?.oneLine ?? "")}
Traits read from its website: ${(brand?.traits as string[] | undefined)?.join(", ") ?? "unknown"}.
Question: ${q.title}
Option a, ${a.name}: ${a.why}
Option b, ${b.name}: ${b.why}
Which option is closer to how this company presents itself today, judged by the screenshot of its website? Answer with JSON {"option":"a"|"b","reason":"one sentence"}.`;
  const parts = shot ? [{ inlineData: { mimeType: "image/png", data: shot } }, { text }] : [{ text }];
  const res = await generate({ model: "gemini-4-hydrogen", parts, json: true, temperature: 0 });
  const pick = (JSON.parse(res.text) as { option?: string; reason?: string });
  console.log(`  ${q.title} -> ${pick.option === "b" ? b.name : a.name} (${pick.reason ?? ""})`);
  return pick.option === "b" ? b.id : a.id;
}

async function answer(id: string, questionId: string, optionId: string) {
  const res = await fetch(`${BASE}/api/runs/${id}/answer`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ questionId, optionId }) });
  if (!res.ok) console.log(`  answer refused (${res.status}): ${await res.text()}`);
}

async function follow(id: string): Promise<Event> {
  const res = await fetch(`${BASE}/api/runs/${id}/events`);
  if (!res.ok || !res.body) throw new Error(`no event stream (${res.status})`);
  const decoder = new TextDecoder();
  let buffer = "";
  let host = "";
  let brand: Event | undefined;
  let shot: string | null = null;
  for await (const chunk of res.body) {
    buffer += decoder.decode(chunk as Uint8Array, { stream: true });
    let cut: number;
    while ((cut = buffer.indexOf("\n\n")) >= 0) {
      const block = buffer.slice(0, cut);
      buffer = buffer.slice(cut + 2);
      const line = block.split("\n").find((l) => l.startsWith("data: "));
      if (!line) continue;
      const e = JSON.parse(line.slice(6)) as Event;
      if (e.type === "look") host = String(e.host);
      if (e.type === "brand") brand = e;
      if (e.type === "stage" && e.status === "done") console.log(`  ${String(e.stage)} ${Math.round(Number(e.ms ?? 0) / 1000)}s`);
      if (e.type === "question") {
        const q = e.question as Question;
        if (q.kind === "taste") {
          shot ??= await screenshot(host);
          await answer(id, q.id, await judge(q, brand, shot).catch(() => q.options[0].id));
        } else if (q.kind === "sources") {
          // Demo brands are built from their websites alone; "use" without files or pages is refused.
          await answer(id, q.id, "skip");
        } else {
          await answer(id, q.id, (q.options.find((o) => o.file) ?? q.options[0]).id);
        }
      }
      if (e.type === "done" || e.type === "error") return e;
    }
  }
  throw new Error("event stream ended without a result");
}

for (const url of process.argv.slice(2)) {
  const t0 = Date.now();
  console.log(`\n${url}`);
  try {
    const id = await start(url);
    const end = await follow(id);
    console.log(end.type === "done" ? `  done v${String(end.version)} in ${Math.round((Date.now() - t0) / 1000)}s` : `  ERROR ${String(end.message)}`);
  } catch (e) {
    console.log(`  ERROR ${(e as Error).message}`);
  }
}
