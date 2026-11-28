// Every public build calls paid models, so there are limits: a number of builds per day for everyone, a few per
// day for each client, and one build per email at a time. Emails and addresses are kept only as hashes here.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { isIP } from "node:net";
import path from "node:path";
import { sha256 } from "./owners.ts";

export type LimitState = { day: string; runs: number; emails: Record<string, number>; clients: Record<string, number> };
/** Who asks for a build: the email they typed and the address the request came from (see clientOf). */
export type Requester = { email: string; client: string };

export const DAILY_RUNS = () => Math.max(0, Number(process.env.INHERIT_DAILY_RUNS ?? 20) || 0);
export const CLIENT_RUNS = () => Math.max(0, Number(process.env.INHERIT_CLIENT_RUNS ?? 3) || 0);
export const EMAIL_COOLDOWN_MS = 30 * 60_000;

const dayOf = (now: number) => new Date(now).toISOString().slice(0, 10);

/** Decide without side effects; the caller records the run only when it really starts. */
export function checkLimit(state: LimitState, who: Requester, now: number, daily = DAILY_RUNS(), perClient = CLIENT_RUNS()): { ok: true } | { ok: false; error: string } {
  const today = state.day === dayOf(now);
  if ((today ? state.runs : 0) >= daily) return { ok: false, error: "Today's public builds are used up. Please try again tomorrow." };
  // Nobody verifies an email, so a new one is free: the address a request comes from limits a person as well.
  if ((today ? state.clients[sha256(who.client)] ?? 0 : 0) >= perClient) return { ok: false, error: "Builds from this connection are used up for today. Please try again tomorrow." };
  const last = state.emails[sha256(who.email)];
  if (last && now - last < EMAIL_COOLDOWN_MS) return { ok: false, error: "This email started a build less than half an hour ago. Please wait for it to finish." };
  return { ok: true };
}

export function recordRun(state: LimitState, who: Requester, now: number): LimitState {
  const day = dayOf(now);
  const fresh = state.day === day ? state : { day, runs: 0, emails: {}, clients: {} };
  const client = sha256(who.client);
  return { day, runs: fresh.runs + 1, emails: { ...fresh.emails, [sha256(who.email)]: now }, clients: { ...fresh.clients, [client]: (fresh.clients[client] ?? 0) + 1 } };
}

/**
 * The client a request came from, as Traefik saw it: X-Real-Ip, else the last X-Forwarded-For entry (the ones
 * before it are whatever the client sent). IPv6 counts by its /64, the block one machine usually gets.
 */
export function clientOf(headers: Headers): string {
  const ip = (headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",").at(-1) || "").trim();
  const bare = ip.replace(/%.*$/, "").replace(/^::ffff:(?=\d+\.\d+\.\d+\.\d+$)/i, "");
  if (isIP(bare) === 4) return bare;
  if (isIP(bare) !== 6) return "unknown";
  const [head, tail] = bare.toLowerCase().split("::");
  const parts = (s: string | undefined) => (s ? s.split(":") : []);
  const size = (groups: string[]) => groups.reduce((n, g) => n + (g.includes(".") ? 2 : 1), 0); // a trailing a.b.c.d is two groups
  const front = parts(head);
  const back = parts(tail);
  const groups = [...front, ...Array<string>(8 - size(front) - size(back)).fill("0"), ...back];
  return `${groups.slice(0, 4).map((g) => g.padStart(4, "0")).join(":")}::/64`;
}

const file = () => path.join(process.cwd(), "data", "limits.json");

export async function loadLimits(): Promise<LimitState> {
  // A file from before the per-client count has no clients yet.
  return readFile(file(), "utf8").then((t) => ({ clients: {}, ...(JSON.parse(t) as Partial<LimitState>) }) as LimitState, () => ({ day: "", runs: 0, emails: {}, clients: {} }));
}

export async function saveLimits(state: LimitState): Promise<void> {
  await mkdir(path.dirname(file()), { recursive: true });
  await writeFile(file(), JSON.stringify(state));
}
