// Slack messages for a run, as plain data (Block Kit). No network here, so it is testable.
import type { Question, Stage } from "../pipeline.ts";

export const STAGE_LABELS: Record<Stage, string> = {
  look: "Look at the site",
  read: "Read inside and outside",
  brand: "Understand the brand",
  company: "Understand the company",
  sources: "Your own sources",
  taste: "Calibrate the taste",
  plan: "Plan the pictures",
  choose: "Choose the mascot",
  draw: "Draw in the brand",
  guide: "Write the guideline",
};

export type StatusState = {
  host: string;
  stages: Partial<Record<Stage, { done: boolean; ms?: number }>>;
  brandLine?: string;
  companyLine?: string;
};

/** The company URL in a mention. Slack wraps links as <https://x|label>; plain domains also count. */
export function extractUrl(text: string): string | null {
  const linked = text.match(/<(https?:\/\/[^|>\s]+)(?:\|[^>]*)?>/);
  if (linked) return linked[1];
  const plain = text.replace(/<@[^>]+>/g, " ").match(/\b((?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s<>]*)?)/i);
  return plain ? plain[1] : null;
}

export function statusBlocks(s: StatusState): { text: string; blocks: unknown[] } {
  const lines = (Object.keys(STAGE_LABELS) as Stage[]).map((stage) => {
    const st = s.stages[stage];
    if (!st) return `○  ${STAGE_LABELS[stage]}`;
    if (!st.done) return `◌  *${STAGE_LABELS[stage]}* …`;
    return `✓  ${STAGE_LABELS[stage]}${st.ms !== undefined ? `  _${Math.round(st.ms / 1000)}s_` : ""}`;
  });
  const text = `Building the brand for ${s.host}`;
  const blocks: unknown[] = [
    { type: "section", text: { type: "mrkdwn", text: `*${text}*` } },
    { type: "section", text: { type: "mrkdwn", text: lines.join("\n") } },
  ];
  const context = [s.brandLine, s.companyLine].filter(Boolean) as string[];
  if (context.length) blocks.push({ type: "context", elements: context.map((t) => ({ type: "mrkdwn", text: t.slice(0, 2900) })) });
  return { text, blocks };
}

export type ChoiceValue = { runId: string; questionId: string; optionId: string; name: string };

/** Button values come back from Slack: accept only the shape we sent, nothing that reshapes a URL. */
export function parseChoice(raw: string): ChoiceValue | null {
  try {
    const v = JSON.parse(raw) as Partial<ChoiceValue>;
    if (typeof v.runId !== "string" || !/^[0-9a-f-]{36}$/.test(v.runId)) return null;
    if (typeof v.questionId !== "string" || !/^(mascot|sources|taste-[a-z]+)$/.test(v.questionId)) return null;
    if (typeof v.optionId !== "string" || !/^[a-z0-9-]{1,40}$/i.test(v.optionId)) return null;
    return { runId: v.runId, questionId: v.questionId, optionId: v.optionId, name: String(v.name ?? "").slice(0, 60) };
  } catch {
    return null;
  }
}

export function choiceBlocks(runId: string, q: Question): { text: string; blocks: unknown[] } {
  const blocks: unknown[] = [{ type: "section", text: { type: "mrkdwn", text: `*${q.title}*\nThree directions, each with a reason. Choose one; you can add a note for the drawing. The pictures keep drawing while you decide.` } }];
  for (const o of q.options) {
    const value: ChoiceValue = { runId, questionId: q.id, optionId: o.id, name: o.name };
    blocks.push({ type: "divider" });
    blocks.push({
      type: "section",
      text: { type: "mrkdwn", text: `*${o.name}*  ${o.concept}\n${o.why}`.slice(0, 2900) },
      accessory: o.file
        ? { type: "button", action_id: `choose_${o.id}`, text: { type: "plain_text", text: `Choose ${o.name}`.slice(0, 75) }, value: JSON.stringify(value) }
        : undefined,
    });
  }
  return { text: q.title, blocks };
}

/** Taste questions are answered with one tap, no form. */
export function tasteBlocks(runId: string, q: Question): { text: string; blocks: unknown[] } {
  const step = q.step ? `  _${q.step.index} of ${q.step.total}_` : "";
  const blocks: unknown[] = [{ type: "section", text: { type: "mrkdwn", text: `*${q.title}*${step}\nTap one. Every choice becomes a rule the agents follow.` } }];
  for (const o of q.options) {
    const value: ChoiceValue = { runId, questionId: q.id, optionId: o.id, name: o.name };
    blocks.push({
      type: "section",
      text: { type: "mrkdwn", text: `*${o.name}*: ${o.why}\n> ${o.preview?.headline ?? o.concept}`.slice(0, 2900) },
      accessory: { type: "button", action_id: `taste_${o.id}`, text: { type: "plain_text", text: o.name.slice(0, 75) }, value: JSON.stringify(value) },
    });
  }
  return { text: q.title, blocks };
}

/**
 * Files and reference sites are added on the build page, not here: Slack only points there and offers to go on
 * without them. The button answers "skip" like the page's own.
 */
export function sourcesBlocks(runId: string, q: Question, runLink: string): { text: string; blocks: unknown[] } {
  const value: ChoiceValue = { runId, questionId: q.id, optionId: "skip", name: "Skip" };
  const text = `Files and reference sites only you have can be added on the build page: ${runLink}`;
  return {
    text,
    blocks: [
      { type: "section", text: { type: "mrkdwn", text: `*${q.title}*\nFiles and reference sites only you have can be added on the <${runLink}|build page>. They win over the website.` } },
      { type: "actions", elements: [{ type: "button", action_id: "sources_skip", text: { type: "plain_text", text: "Continue without" }, value: JSON.stringify(value) }] },
    ],
  };
}

export function sourcesAnsweredBlocks(q: Question, optionId: string, auto: boolean): { text: string; blocks: unknown[] } {
  const text = optionId === "use" ? "Using the files and sites added on the build page." : auto ? "Nothing was added in time, so the build goes on without own sources." : "Going on without own sources.";
  return { text, blocks: [{ type: "section", text: { type: "mrkdwn", text: `*${q.title}*\n${text}` } }] };
}

export function chosenBlocks(q: Question, optionId: string, comment: string | undefined, auto: boolean): { text: string; blocks: unknown[] } {
  const chosen = q.options.find((o) => o.id === optionId);
  const text = `${auto ? "Picked automatically" : "Chosen"}: ${chosen?.name ?? (optionId || "skipped")}${comment ? `, with the note "${comment}"` : ""}`;
  return {
    text,
    blocks: [
      { type: "section", text: { type: "mrkdwn", text: `*${q.title}*` } },
      { type: "section", text: { type: "mrkdwn", text: `${text}\n_${chosen?.concept ?? ""}_` } },
    ],
  };
}

export function noteModal(meta: ChoiceValue & { channel: string; threadTs: string }): unknown {
  return {
    type: "modal",
    callback_id: "mascot_note",
    private_metadata: JSON.stringify(meta),
    title: { type: "plain_text", text: "Choose the mascot" },
    submit: { type: "plain_text", text: `Choose ${meta.name}`.slice(0, 24) },
    close: { type: "plain_text", text: "Cancel" },
    blocks: [
      { type: "section", text: { type: "mrkdwn", text: `Go with *${meta.name}*?` } },
      {
        type: "input",
        block_id: "note",
        optional: true,
        label: { type: "plain_text", text: "Note for the drawing" },
        hint: { type: "plain_text", text: "Shape, details or color. Leave empty to keep the drawing as it is." },
        element: { type: "plain_text_input", action_id: "value", max_length: 300, placeholder: { type: "plain_text", text: "e.g. rounder, no padlock, green screen" } },
      },
    ],
  };
}
