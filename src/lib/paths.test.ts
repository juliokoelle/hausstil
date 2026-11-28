import { test } from "node:test";
import assert from "node:assert/strict";
import { hostDir, validHost, within } from "./paths.ts";

test("only real hostnames pass", () => {
  for (const ok of ["qontext.ai", "raycast.com", "hackathon.juliokoelle.com", "tech-europe.io"]) assert.equal(validHost(ok), true, ok);
  for (const bad of ["..", "a..b", "../etc", "a/b", "", ".", "localhost", "-a.com", "a.com/"]) assert.equal(validHost(bad), false, bad);
});

test("a joined path cannot leave its folder", () => {
  assert.equal(within("/data/context/x.com", "brand", "a.svg"), "/data/context/x.com/brand/a.svg");
  assert.throws(() => within("/data/context/x.com", "../../secret"));
  assert.throws(() => within("/data/context/x.com", "/etc/passwd"));
  assert.throws(() => hostDir("/data/context", ".."));
});
