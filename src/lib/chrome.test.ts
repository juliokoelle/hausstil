import { test } from "node:test";
import assert from "node:assert/strict";
import { chromeOptions } from "./chrome.ts";

test("with a proxy, the browser sends everything through it, loopback and link-local included", () => {
  assert.deepEqual(chromeOptions("socks5://127.0.0.1:1080").proxy, { server: "socks5://127.0.0.1:1080", bypass: "<-loopback>" });
  assert.equal(chromeOptions().proxy, undefined);
});
