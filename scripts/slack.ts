// Usage: node --env-file=.env scripts/slack.ts   (with the web app running)
// Slack bot over Socket Mode: "@inherit qontext.ai" builds the brand through the web app's API,
// posts progress in the thread, asks for the mascot with buttons, and ends with the showroom link.
import { SocketModeClient } from "@slack/socket-mode";
import { WebClient } from "@slack/web-api";
import { choiceBlocks, chosenBlocks, extractUrl, noteModal, parseChoice, sourcesAnsweredBlocks, sourcesBlocks, statusBlocks, tasteBlocks } from "../src/lib/slack/blocks.ts";
import type { ChoiceValue, StatusState } from "../src/lib/slack/blocks.ts";
import type { Question, RunEvent } from "../src/lib/pipeline.ts";
import { closePngRenderer, svgToPng } from "../src/lib/svg-png.ts";

const appToken = process.env.SLACK_APP_TOKEN;
const botToken = process.env.SLACK_BOT_TOKEN;
if (!appToken?.startsWith("xapp-") || !botToken?.startsWith("xoxb-")) {
  console.error("Set SLACK_APP_TOKEN (xapp-...) and SLACK_BOT_TOKEN (xoxb-...) in .env");
  process.exit(1);
}
const BASE = new URL(process.env.INHERIT_URL ?? "http://localhost:3010").origin;

/** Every request goes to the inherit app itself; ids and hosts are checked before they become part of a URL. */
function api(...segments: string[]): URL {
  for (const s of segments) if (!/^[a-z0-9][a-z0-9.-]{0,252}$/i.test(s) || s.includes("..")) throw new Error("Unexpected value in an API path");
  return new URL(`/api/${segments.join("/")}`, BASE);
}
const PUBLIC = process.env.INHERIT_PUBLIC_URL ?? BASE;

const socket = new SocketModeClient({ appToken });
const web = new WebClient(botToken);
const seen = new Set<string>();

type Thread = { channel: string; threadTs: string };

socket.on("app_mention", async ({ event, body, ack }) => {
  await ack();
  if (seen.has(body.event_id)) return;
  seen.add(body.event_id);
  const where: Thread = { channel: event.channel, threadTs: event.thread_ts ?? event.ts };
  const url = extractUrl(event.text ?? "");
  if (!url) {
    await say(where, "Send me a company website, for example `@inherit qontext.ai`.");
    return;
  }
  try {
    const res = await fetch(api("runs"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
    const run = (await res.json()) as { id?: string; host?: string; error?: string };
    if (res.status === 409) return void (await say(where, "I am building another brand right now. Try again in a few minutes."));
    if (!res.ok || !run.id || !run.host) return void (await say(where, `I could not start: ${run.error ?? res.status}`));
    await follow(run.id, run.host, where);
  } catch (e) {
    await say(where, `Something went wrong: ${(e as Error).message}`);
  }
});

socket.on("interactive", async ({ body, ack }) => {
  // A mascot button opens a small form for an optional note.
  if (body.type === "block_actions") {
    await ack();
    const action = body.actions?.[0];
    // A taste button answers right away, and so does going on without own sources.
    if (action?.action_id?.startsWith("taste_") || action?.action_id === "sources_skip") {
      const value = parseChoice(action.value);
      if (!value) return;
      await fetch(api("runs", value.runId, "answer"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: value.questionId, optionId: value.optionId }),
      }).catch(() => {});
      return;
    }
    if (!action?.action_id?.startsWith("choose_")) return;
    const value = parseChoice(action.value);
    if (!value) return;
    const threadTs = body.message?.thread_ts ?? body.message?.ts;
    await web.views.open({ trigger_id: body.trigger_id, view: noteModal({ ...value, channel: body.channel.id, threadTs }) as never });
    return;
  }
  // The form was sent: answer the run.
  if (body.type === "view_submission" && body.view?.callback_id === "mascot_note") {
    await ack();
    const meta = parseChoice(body.view.private_metadata ?? "");
    const extra = JSON.parse(body.view.private_metadata ?? "{}") as { channel?: unknown; threadTs?: unknown };
    if (!meta || typeof extra.channel !== "string" || typeof extra.threadTs !== "string") return;
    const where = { channel: extra.channel, threadTs: extra.threadTs };
    const note = body.view.state?.values?.note?.value?.value as string | null | undefined;
    const res = await fetch(api("runs", meta.runId, "answer"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId: meta.questionId, optionId: meta.optionId, comment: note ?? undefined }),
    });
    if (!res.ok) await say(where, "That choice did not go through, the mascot was already chosen.");
    return;
  }
  await ack();
});

/** Mirror one run into a Slack thread, from its first event to the showroom link. */
async function follow(runId: string, host: string, where: Thread): Promise<void> {
  const state: StatusState = { host, stages: {} };
  let brandName: string | undefined;
  const status = await web.chat.postMessage({ channel: where.channel, thread_ts: where.threadTs, unfurl_links: false, unfurl_media: false, ...statusBlocks(state) } as never);
  const asked = new Map<string, { question: Question; ts?: string }>();
  let pending: ReturnType<typeof setTimeout> | null = null;
  const refresh = () => {
    if (pending) return;
    pending = setTimeout(async () => {
      pending = null;
      await web.chat.update({ channel: where.channel, ts: status.ts!, ...statusBlocks(state) } as never).catch(() => {});
    }, 800);
  };

  for await (const e of events(runId)) {
    switch (e.type) {
      case "stage":
        state.stages[e.stage] = { done: e.status === "done", ms: e.ms };
        refresh();
        break;
      case "brand":
        brandName = e.name;
        state.brandLine = `*${e.name}*: ${e.colors.map((c) => `\`${c.hex}\``).join(" ")} · ${e.fonts.join(", ")} · ${e.traits.join(", ").toLowerCase()}`;
        refresh();
        break;
      case "company":
        state.companyLine = e.whatTheyDo;
        refresh();
        break;
      case "question": {
        const question = e.question;
        // Own sources are added on the build page; here there is only the way on without them.
        if (question.kind === "sources") {
          const msg = await web.chat.postMessage({ channel: where.channel, thread_ts: where.threadTs, unfurl_links: false, ...sourcesBlocks(runId, question, `${PUBLIC}/run/${runId}`) } as never);
          asked.set(question.id, { question, ts: msg.ts });
          break;
        }
        if (question.kind === "taste") {
          const msg = await web.chat.postMessage({ channel: where.channel, thread_ts: where.threadTs, ...tasteBlocks(runId, question) } as never);
          asked.set(question.id, { question, ts: msg.ts });
          break;
        }
        const files = await Promise.all(
          question.options.filter((o) => o.file).map(async (o) => ({
            file: await asPng(host, o.file!),
            filename: `${o.name.toLowerCase()}.png`,
            title: `${o.name}: ${o.concept}`,
          })),
        );
        if (files.length) await web.filesUploadV2({ channel_id: where.channel, thread_ts: where.threadTs, initial_comment: "Three characters for the mascot:", file_uploads: files } as never).catch((err) => console.error("upload", err.message));
        const msg = await web.chat.postMessage({ channel: where.channel, thread_ts: where.threadTs, ...choiceBlocks(runId, question) } as never);
        asked.set(question.id, { question, ts: msg.ts });
        break;
      }
      case "answered": {
        const q = asked.get(e.questionId);
        if (!q?.ts) break;
        const blocks = q.question.kind === "sources" ? sourcesAnsweredBlocks(q.question, e.optionId, e.auto) : chosenBlocks(q.question, e.optionId, e.comment, e.auto);
        await web.chat.update({ channel: where.channel, ts: q.ts, ...blocks } as never).catch(() => {});
        break;
      }
      case "visual":
        if (e.kind === "mascot" && e.file) {
          const png = await asPng(host, e.file);
          await web.filesUploadV2({ channel_id: where.channel, thread_ts: where.threadTs, file: png, filename: "mascot.png", title: `${e.title}, in the brand` } as never).catch((err) => console.error("upload", err.message));
        }
        break;
      case "done": {
        await new Promise((r) => setTimeout(r, 900));
        await web.chat.update({ channel: where.channel, ts: status.ts!, ...statusBlocks(state) } as never).catch(() => {});
        // The closing word: where the brand now lives, for people and for agents.
        const link = `${PUBLIC}/b/${host}`;
        const name = brandName ?? host;
        const minutes = Math.max(1, Math.round(e.ms / 60_000));
        await web.chat.postMessage({
          channel: where.channel,
          thread_ts: where.threadTs,
          text: `The brand system for ${name} is ready: ${link}`,
          unfurl_links: false,
          blocks: [
            { type: "section", text: { type: "mrkdwn", text: `*The brand system for ${name} is ready.* Version ${e.version}, built in about ${minutes} min.` } },
            { type: "section", text: { type: "mrkdwn", text: `*Your showroom:* <${link}|open ${name} in inherit>\nGuideline, mascot and its states, pictures of the company, touchpoints and every version. Correct it there in plain words; each correction becomes a new version.` } },
            { type: "section", text: { type: "mrkdwn", text: `*For your agents:* the same brand as an MCP server and a skill file, so every draft starts on-brand and is checked against it. <${PUBLIC}/#agents|How agents read it>` } },
            { type: "context", elements: [{ type: "mrkdwn", text: `Your system lives at <${link}|${link.replace(/^https?:\/\//, "")}>. Ask me again here any time.` }] },
          ],
        } as never);
        return;
      }
      case "error":
        await say(where, `The run failed: ${e.message}`);
        return;
    }
  }
}

async function* events(runId: string): AsyncGenerator<RunEvent> {
  const res = await fetch(api("runs", runId, "events"));
  if (!res.ok || !res.body) throw new Error(`event stream: HTTP ${res.status}`);
  const decoder = new TextDecoder();
  let buffer = "";
  for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
    buffer += decoder.decode(chunk, { stream: true });
    let cut: number;
    while ((cut = buffer.indexOf("\n\n")) !== -1) {
      const frame = buffer.slice(0, cut);
      buffer = buffer.slice(cut + 2);
      const data = frame.split("\n").find((l) => l.startsWith("data: "));
      if (data) yield JSON.parse(data.slice(6)) as RunEvent;
    }
  }
}

/** Slack shows PNG: rendered characters already are, drawn SVGs are converted. */
async function asPng(host: string, path: string): Promise<Buffer> {
  if (!path.endsWith(".svg")) {
    const url = api("brands", host, "file");
    url.searchParams.set("path", path);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`file ${path}: HTTP ${res.status}`);
    return Buffer.from(await res.arrayBuffer());
  }
  return svgToPng(await getFile(host, path));
}

async function getFile(host: string, path: string): Promise<string> {
  const url = api("brands", host, "file");
  url.searchParams.set("path", path);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`file ${path}: HTTP ${res.status}`);
  return res.text();
}

async function say(where: Thread, text: string): Promise<void> {
  await web.chat.postMessage({ channel: where.channel, thread_ts: where.threadTs, text, unfurl_links: false });
}

process.on("SIGINT", async () => {
  await closePngRenderer();
  process.exit(0);
});

await socket.start();
const me = await web.auth.test();
console.log(`inherit is listening in Slack as @${me.user} (${me.team}). Web app: ${BASE}`);
