// Verifies examples.jsonl and test.jsonl. Usage: node verify.mjs <eval-dir>
import { readFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2];
const LANGS = ["en", "de", "fr", "es", "pt"];
const TYPES = ["commitment", "decision", "next_step"];
const ITEM_KEYS = ["type", "owner", "text", "due", "evidence"];
const LINE_RE = /^([^:\n]{1,40}): (\S.*)$/;
const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);

function check(file, expectedTotal, expectedPerLang) {
  const raw = readFileSync(join(dir, file), "utf8");
  const rows = raw.split("\n").filter((l, i, a) => !(i === a.length - 1 && l === ""));
  const perLang = Object.fromEntries(LANGS.map((l) => [l, 0]));
  const emptyPerLang = Object.fromEntries(LANGS.map((l) => [l, 0]));
  const typeCounts = Object.fromEntries(TYPES.map((t) => [t, 0]));
  const speakers = Object.fromEntries(LANGS.map((l) => [l, new Set()]));
  const inputs = [];
  let itemCount = 0;

  rows.forEach((row, i) => {
    const at = `${file}:${i + 1}`;
    let obj;
    try { obj = JSON.parse(row); } catch (e) { return err(at, `line is not JSON (${e.message})`); }
    const keys = Object.keys(obj);
    if (keys.join(",") !== "lang,input,output") err(at, `keys are [${keys}], expected [lang,input,output]`);
    if (!LANGS.includes(obj.lang)) return err(at, `invalid lang ${obj.lang}`);
    perLang[obj.lang]++;
    if (typeof obj.input !== "string" || typeof obj.output !== "string") return err(at, "input and output must be strings");
    inputs.push(obj.input);

    const lines = obj.input.split("\n");
    if (lines.length < 6 || lines.length > 14) err(at, `input has ${lines.length} lines, expected 6 to 14`);
    const lineSpeakers = [];
    lines.forEach((l, j) => {
      const m = l.match(LINE_RE);
      if (!m) err(at, `input line ${j + 1} is not "Name: text": ${JSON.stringify(l)}`);
      else { lineSpeakers.push([m[1], m[2]]); speakers[obj.lang].add(m[1]); }
    });
    const speakerSet = new Set(lineSpeakers.map(([s]) => s));

    let out;
    try { out = JSON.parse(obj.output); } catch (e) { return err(at, `output is not JSON (${e.message})`); }
    if (out === null || typeof out !== "object" || Array.isArray(out)) return err(at, "output is not an object");
    if (Object.keys(out).join(",") !== "items") err(at, `output keys are [${Object.keys(out)}], expected [items]`);
    if (!Array.isArray(out.items)) return err(at, "items is not an array");
    if (out.items.length === 0) emptyPerLang[obj.lang]++;

    let lastPos = -1;
    out.items.forEach((it, k) => {
      const w = `${at} item ${k + 1}`;
      itemCount++;
      if (it === null || typeof it !== "object") return err(w, "item is not an object");
      if (Object.keys(it).join(",") !== ITEM_KEYS.join(",")) err(w, `keys are [${Object.keys(it)}], expected [${ITEM_KEYS}]`);
      if (!TYPES.includes(it.type)) err(w, `invalid type ${it.type}`);
      else typeCounts[it.type]++;
      if (!(it.owner === null || (typeof it.owner === "string" && it.owner.length > 0))) err(w, "owner must be a non-empty string or null");
      if (typeof it.text !== "string" || it.text.trim() === "") err(w, "text must be a non-empty string");
      else if (/[.\s]$/.test(it.text)) err(w, `text ends with a period or space: ${JSON.stringify(it.text)}`);
      if (!(it.due === null || (typeof it.due === "string" && it.due.length > 0))) err(w, "due must be a non-empty string or null");
      if (typeof it.evidence !== "string" || it.evidence.length === 0) return err(w, "evidence must be a non-empty string");

      // evidence: verbatim substring, from a single line, not including the speaker label
      const pos = obj.input.indexOf(it.evidence);
      if (pos === -1) err(w, `evidence is not a verbatim substring of input: ${JSON.stringify(it.evidence)}`);
      if (it.evidence.includes("\n")) err(w, "evidence spans more than one line");
      const evLines = lineSpeakers.filter(([, text]) => text.includes(it.evidence));
      if (pos !== -1 && evLines.length === 0) err(w, "evidence includes a speaker label");
      if (pos !== -1 && pos < lastPos) err(w, "items are not in transcript order");
      if (pos !== -1) lastPos = pos;

      // due: verbatim substring
      if (typeof it.due === "string" && !obj.input.includes(it.due)) err(w, `due is not a verbatim substring of input: ${JSON.stringify(it.due)}`);

      // conventions per type
      if (it.type === "commitment") {
        if (it.owner === null) err(w, "commitment without owner");
        else {
          if (!speakerSet.has(it.owner)) err(w, `owner ${it.owner} is not a speaker in the input`);
          if (!evLines.some(([s]) => s === it.owner)) err(w, `commitment evidence is not from the owner's (${it.owner}) line`);
        }
      }
      if (it.type === "decision" && (it.owner !== null || it.due !== null)) err(w, "decision must have owner null and due null");
      if (it.type === "next_step" && it.owner !== null) err(w, "next_step must have owner null");
    });
  });

  if (rows.length !== expectedTotal) err(file, `has ${rows.length} examples, expected ${expectedTotal}`);
  for (const l of LANGS) {
    if (perLang[l] !== expectedPerLang) err(file, `${l} has ${perLang[l]} examples, expected ${expectedPerLang}`);
    if (emptyPerLang[l] < 1) err(file, `${l} has no empty example`);
  }
  if (new Set(inputs).size !== inputs.length) err(file, "duplicate inputs");
  return { rows: rows.length, perLang, emptyPerLang, typeCounts, itemCount, speakers, inputs };
}

const train = check("examples.jsonl", 40, 8);
const test = check("test.jsonl", 20, 4);

// held-out: no shared inputs, no shared speaker names per language
for (const inp of test.inputs) if (train.inputs.includes(inp)) err("test.jsonl", "input also appears in examples.jsonl");
for (const l of LANGS) {
  const shared = [...test.speakers[l]].filter((s) => train.speakers[l].has(s));
  if (shared.length) err("test.jsonl", `${l} speaker names also used in train: ${shared.join(", ")}`);
}

for (const [name, r] of [["examples.jsonl", train], ["test.jsonl", test]]) {
  console.log(`${name}: ${r.rows} examples, ${r.itemCount} items`);
  console.log(`  per language: ${LANGS.map((l) => `${l}=${r.perLang[l]}`).join(" ")}`);
  console.log(`  empty outputs: ${LANGS.map((l) => `${l}=${r.emptyPerLang[l]}`).join(" ")}`);
  console.log(`  item types: ${TYPES.map((t) => `${t}=${r.typeCounts[t]}`).join(" ")}`);
}
if (errors.length) {
  console.log(`\nFAILED with ${errors.length} error(s):`);
  for (const e of errors) console.log(`- ${e}`);
  process.exit(1);
}
console.log("\nAll checks passed.");
