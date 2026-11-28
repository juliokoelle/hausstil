import { test } from "node:test";
import assert from "node:assert/strict";
import { choiceBlocks, extractUrl, parseChoice, statusBlocks, tasteBlocks } from "./blocks.ts";

test("extracts the company URL from a Slack mention", () => {
  assert.equal(extractUrl("<@U123> <https://qontext.ai|qontext.ai>"), "https://qontext.ai");
  assert.equal(extractUrl("<@U123> please do <http://techeurope.io>"), "http://techeurope.io");
  assert.equal(extractUrl("<@U123> starnotch.app"), "starnotch.app");
  assert.equal(extractUrl("<@U123> hello there"), null);
});

test("status shows done, running and waiting stages", () => {
  const { blocks } = statusBlocks({ host: "qontext.ai", stages: { look: { done: true, ms: 5000 }, read: { done: false } } });
  const body = JSON.stringify(blocks);
  assert.match(body, /✓  Look at the site  _5s_/);
  assert.match(body, /◌  \*Read inside and outside\*/);
  assert.match(body, /○  Understand the brand/);
});

test("each mascot option gets a button carrying the run and option", () => {
  const { blocks } = choiceBlocks("run-1", {
    id: "mascot",
    kind: "mascot",
    title: "Which mascot fits Qontext?",
    options: [
      { id: "a", name: "Otto", concept: "A marmot", why: "Alpine calm", personality: "", file: "x.svg" },
      { id: "b", name: "Pip", concept: "A terminal", why: "ASCII look", personality: "", file: null },
    ],
  });
  const buttons = (blocks as { accessory?: { value: string } }[]).filter((b) => b.accessory).map((b) => JSON.parse(b.accessory!.value));
  assert.deepEqual(buttons, [{ runId: "run-1", questionId: "mascot", optionId: "a", name: "Otto" }]);
});

test("taste options answer with one tap and show the step", () => {
  const { blocks } = tasteBlocks("run-2", {
    id: "taste-tone",
    kind: "taste",
    title: "Which voice feels more like you?",
    step: { index: 1, total: 4 },
    options: [
      { id: "a", name: "Calm", concept: "Context for every agent", why: "Plain and understated", personality: "", file: null },
      { id: "b", name: "Bold", concept: "Your agents, finally informed", why: "Loud and confident", personality: "", file: null },
    ],
  });
  assert.match(JSON.stringify(blocks[0]), /1 of 4/);
  const buttons = (blocks as { accessory?: { action_id: string; value: string } }[]).filter((b) => b.accessory).map((b) => [b.accessory!.action_id, JSON.parse(b.accessory!.value).optionId]);
  assert.deepEqual(buttons, [["taste_a", "a"], ["taste_b", "b"]]);
});

test("only button values of the shape we sent are accepted", () => {
  const ok = { runId: "98603299-2f96-476b-b96e-d9736933d6f5", questionId: "taste-tone", optionId: "a", name: "Calm" };
  assert.deepEqual(parseChoice(JSON.stringify(ok)), ok);
  assert.equal(parseChoice(JSON.stringify({ ...ok, runId: "../../api/runs" })), null);
  assert.equal(parseChoice(JSON.stringify({ ...ok, questionId: "x?y=1" })), null);
  assert.equal(parseChoice("not json"), null);
});
