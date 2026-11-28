// Every public build calls paid models, so there are limits: a number of builds per day for everyone,
// and one build per email at a time. Emails are kept only as hashes here.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { sha256 } from "./owners.ts";

export type LimitState = { day: string; runs: number; emails: Record<string, number> };

export const DAILY_RUNS = () => Math.max(0, Number(process.env.INHERIT_DAILY_RUNS ?? 20) || 0);
export const EMAIL_COOLDOWN_MS = 30 * 60_000;

/** Decide without side effects; the caller records the run only when it really starts. */
export function checkLimit(state: LimitState, email: string, now: number, daily = DAILY_RUNS()): { ok: true } | { ok: false; error: string } {
  const day = new Date(now).toISOString().slice(0, 10);
  const runs = state.day === day ? state.runs : 0;
  if (runs >= daily) return { ok: false, error: "Today's public builds are used up. Please try again tomorrow." };
  const last = state.emails[sha256(email)];
  if (last && now - last < EMAIL_COOLDOWN_MS) return { ok: false, error: "This email started a build less than half an hour ago. Please wait for it to finish." };
  return { ok: true };
}

export function recordRun(state: LimitState, email: string, now: number): LimitState {
  const day = new Date(now).toISOString().slice(0, 10);
  const fresh = state.day === day ? state : { day, runs: 0, emails: {} };
  return { day, runs: fresh.runs + 1, emails: { ...fresh.emails, [sha256(email)]: now } };
}

const file = () => path.join(process.cwd(), "data", "limits.json");

export async function loadLimits(): Promise<LimitState> {
  return readFile(file(), "utf8").then((t) => JSON.parse(t) as LimitState, () => ({ day: "", runs: 0, emails: {} }));
}

export async function saveLimits(state: LimitState): Promise<void> {
  await mkdir(path.dirname(file()), { recursive: true });
  await writeFile(file(), JSON.stringify(state));
}
