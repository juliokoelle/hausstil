// Owners may use paid models on their own showroom: corrections, comment applies, the mascot studio, the
// inspector, and the guideline and touchpoints rewritten after a change. So that spending has limits: a daily
// budget per showroom, so one owner cannot use up everyone's, and one for all owners together, because every
// public build adds an owner. Units are taken before the model is called and never given back, since a failed
// answer is billed too. The admin is never charged.

/** Units per action, roughly its model calls: a text call is one unit, an image two. */
export const COST = {
  correction: 1,
  apply: 1, // a comment applied is a correction
  inspect: 3, // check, rewrite, check again
  refine: 2, // one image
  ideas: 7, // a planning call and three images
  touchpoints: 4, // copy and its check, at most twice
  guideline: 14, // two long answers and six mascot states
} as const;
export type PaidAction = keyof typeof COST;

export type SpendState = { day: string; total: number; hosts: Map<string, number> };
export type Budgets = { host: number; total: number };

export const HOST_DAILY_UNITS = 60;
export const DAILY_OWNER_UNITS = () => Math.max(0, Number(process.env.INHERIT_DAILY_OWNER_UNITS ?? 300) || 0);

/** Take units from both of today's budgets, or say which one is used up. Pure: the caller keeps the state. */
export function reserve(state: SpendState, host: string, units: number, now: number, budgets: Budgets = { host: HOST_DAILY_UNITS, total: DAILY_OWNER_UNITS() }): { ok: true; state: SpendState } | { ok: false; error: string } {
  const day = new Date(now).toISOString().slice(0, 10);
  const today = state.day === day ? state : { day, total: 0, hosts: new Map<string, number>() };
  const used = today.hosts.get(host) ?? 0;
  if (used + units > budgets.host) return { ok: false, error: "Today's AI budget for this showroom is used up. Please try again tomorrow." };
  if (today.total + units > budgets.total) return { ok: false, error: "Today's AI budget for all showrooms is used up. Please try again tomorrow." };
  return { ok: true, state: { day, total: today.total + units, hosts: new Map(today.hosts).set(host, used + units) } };
}

// One state for every route, kept on globalThis like the run registry (runs.ts). It starts again with the process.
const live = ((globalThis as unknown as { __inheritSpend?: { state: SpendState } }).__inheritSpend ??= { state: { day: "", total: 0, hosts: new Map() } });

/** Charge an action before its model call: null when it may go ahead, otherwise the 429 to answer with. */
export function charge(request: Request, host: string, action: PaidAction, now = Date.now()): Response | null {
  if (request.headers.get("x-inherit-admin") === "1") return null;
  // Check and take in one step, with no await between them, so parallel requests cannot pass on the same count.
  const r = reserve(live.state, host, COST[action], now);
  if (!r.ok) return Response.json({ error: r.error }, { status: 429 });
  live.state = r.state;
  return null;
}

/** A charge for work that may turn out unnecessary: taken only if and when `take` is called. */
export function chargeLater(request: Request, host: string, action: PaidAction, now?: number): { take: () => boolean; refused: () => Response | null } {
  let refused: Response | null = null;
  return {
    take: () => {
      refused = charge(request, host, action, now);
      return refused === null;
    },
    refused: () => refused,
  };
}
