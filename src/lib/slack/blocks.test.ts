import { test } from "node:test";
import assert from "node:assert/strict";
import { choiceBlocks, extractUrl, parseChoice, sourcesAnsweredBlocks, sourcesBlocks, statusBlocks, tasteBlocks } from "./blocks.ts";
import { SOURCES_QUESTION } from "../sources/rules.ts";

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

test("own sources are added on the build page; Slack links there and offers to go on without them", () => {
  const runId = "98603299-2f96-476b-b96e-d9736933d6f5";
  const { text, blocks } = sourcesBlocks(runId, SOURCES_QUESTION, `https://inherit.example/run/${runId}`);
  assert.match(text, new RegExp(`https://inherit.example/run/${runId}`));
  assert.match(JSON.stringify(blocks[0]), /<https:\/\/inherit.example\/run\/[0-9a-f-]+\|build page>/);
  const [button] = (blocks[1] as { elements: { action_id: string; text: { text: string }; value: string }[] }).elements;
  assert.deepEqual([button.action_id, button.text.text], ["sources_skip", "Continue without"]);
  assert.deepEqual(parseChoice(button.value), { runId, questionId: "sources", optionId: "skip", name: "Skip" });
  assert.match(sourcesAnsweredBlocks(SOURCES_QUESTION, "skip", true).text, /Nothing was added in time/);
  assert.match(sourcesAnsweredBlocks(SOURCES_QUESTION, "use", false).text, /Using the files and sites/);
  // The status lists the step in its place.
  const lines = JSON.stringify(statusBlocks({ host: "acme.com", stages: { sources: { done: false } } }).blocks);
  assert.match(lines, /Understand the company\\n◌  \*Your own sources\* …\\n○  Calibrate the taste/);
});

test("only button values of the shape we sent are accepted", () => {
  const ok = { runId: "98603299-2f96-476b-b96e-d9736933d6f5", questionId: "taste-tone", optionId: "a", name: "Calm" };
  assert.deepEqual(parseChoice(JSON.stringify(ok)), ok);
  assert.equal(parseChoice(JSON.stringify({ ...ok, runId: "../../api/runs" })), null);
  assert.equal(parseChoice(JSON.stringify({ ...ok, questionId: "x?y=1" })), null);
  assert.equal(parseChoice("not json"), null);
});
