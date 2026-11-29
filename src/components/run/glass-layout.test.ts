import test from "node:test";
import assert from "node:assert/strict";
import { EDGE, HOME, TOP, clampCenter, glassSize, reach } from "./glass-layout.ts";

// Stages as the page makes them: phone, tablet, the desktop column at several heights, a wide short one.
const STAGES = [[358, 218], [374, 220], [600, 300], [736, 320], [440, 384], [467, 560], [520, 640], [992, 440]];

test("every shape stays on the stage and below the chips, wherever it is pushed", () => {
  for (const [w, h] of STAGES) {
    const { r, prism } = glassSize(w, h);
    for (const shape of [0, 1, 2]) {
      const extent = reach(shape, prism) * r * 1.02;
      for (const [x, y] of [[HOME.x * w, HOME.y * h], [0, 0], [w, h], [w, 0], [0, h]]) {
        const c = clampCenter(x, y, w, h, reach(shape, prism) * r);
        assert.ok(c.x - extent >= EDGE - 0.01 && c.x + extent <= w - EDGE + 0.01, `shape ${shape} leaves the sides of ${w}x${h} at x ${c.x}`);
        assert.ok(c.y - extent >= TOP - 0.01 && c.y + extent <= h - EDGE + 0.01, `shape ${shape} leaves ${w}x${h} at y ${c.y}`);
      }
    }
  }
});

test("the prism is drawn smaller only where its full size does not fit", () => {
  assert.equal(glassSize(467, 560).prism, 1.18);
  assert.equal(glassSize(358, 218).prism, 1);
  // On a short phone stage the glass gets smaller instead of reaching into the chips.
  assert.ok(glassSize(358, 218).r < 0.3 * 218);
});
