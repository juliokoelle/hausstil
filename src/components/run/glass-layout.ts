// Where the glass may sit on the stage and how big it is. Shared by the WebGL glass and the still CSS
// glass, so both rest in the same place, and pure, so it has a test (glass-layout.test.ts).

export const SHAPES = ["lens", "prism", "diamond"] as const;

/** The chips run along the top of the stage: no part of the glass goes above this line (CSS px). */
export const TOP = 48;
/** Room kept free at the other edges (CSS px). */
export const EDGE = 8;
/** Room for the glass's slow breathing and the squash of a tap. */
const BREATH = 1.02;

/** How far a shape reaches from its centre at any rotation, in radii: its circumradius plus the rounding. */
export function reach(shape: number, prism: number): number {
  if (shape === 1) return prism * 1.1547 + 0.07;
  if (shape === 2) return 1.29;
  return 1;
}

export type GlassSize = { r: number; prism: number };

/**
 * The glass's radius for a stage: a share of its shorter side, small enough that every shape fits below
 * the chips. The prism reaches furthest; where its full size does not fit, it is drawn a little smaller.
 */
export function glassSize(w: number, h: number): GlassSize {
  const share = Math.min(w, h) * (w < 520 ? 0.3 : 0.27);
  const diamond = reach(2, 1) * 2 * BREATH;
  const r = Math.max(12, Math.min(share, (h - TOP - EDGE) / diamond, (w - 2 * EDGE) / diamond));
  const big = reach(1, 1.18) * 2 * BREATH * r;
  return { r, prism: big + TOP + EDGE <= h && big + 2 * EDGE <= w ? 1.18 : 1 };
}

/** The point nearest to (x, y) where the whole shape stays on the stage and below the chips. */
export function clampCenter(x: number, y: number, w: number, h: number, extent: number): { x: number; y: number } {
  const e = extent * BREATH;
  const fit = (min: number, max: number, v: number) => (min > max ? (min + max) / 2 : Math.min(max, Math.max(min, v)));
  return { x: fit(e + EDGE, w - e - EDGE, x), y: fit(TOP + e, h - e - EDGE, y) };
}

/** Where the glass rests: a little right of the middle, where it magnifies the end of the word. */
export const HOME = { x: 0.6, y: 0.5 };
