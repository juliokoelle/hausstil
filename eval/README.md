# Evaluation data: local extraction

Tara's local extraction step turns a transcript chunk into commitments, decisions and next steps as JSON (see [docs/design.md](../docs/design.md), step 6). This folder holds the task definition, prompt examples and a held-out test set to measure a local model against Gemini.

| File | Content |
|---|---|
| `task.md` | Task description, used as the system prompt for every model |
| `examples.jsonl` | 40 worked examples, 8 per language, used as few-shot examples in prompts |
| `test.jsonl` | 20 held-out examples, 4 per language, used only for measurement |
| `verify.mjs` | Checks both files: schema, counts per language, verbatim evidence, no overlap |

Languages: English (`en`), German (`de`), French (`fr`), Spanish (`es`), Brazilian Portuguese (`pt`).

Check the data with `node eval/verify.mjs eval`.

## Format

One JSON object per line:

```
{"lang":"de","input":"Name: ...\nName: ...","output":"{\"items\":[...]}"}
```

`input` is a transcript chunk of 6 to 14 lines. `output` is the expected answer, a JSON string in the schema from `task.md`.

Each language's examples include at least one chunk with no items, one with a hypothetical that must be ignored, one with a withdrawn commitment, one with several items of different types and one with a relative date. Every evidence quote and every due phrase is a verbatim substring of its input.

## All data is fictional

Every person, company and conversation in these files was invented for this repository. There are no real people, brands, customers or recordings. Place names appear only as setting.

## How the test set is used

`test.jsonl` is never used as a prompt example. It uses different scenarios and speaker names from `examples.jsonl`. Each language has at least one chunk with no items and one tricky chunk (a withdrawn commitment, a reversed decision, maybes next to firm promises).

The same 20 chunks run through a local open model (Gemma via Ollama) and Gemini. Each output is compared with the expected output for valid JSON, items found, wrong items and missed items, alongside latency and cost per 1,000 conversations.
