# Training data: local extraction model

This folder holds the data for fine-tuning a small language model on the Distil Labs platform. The model is Tara's local extraction step: a transcript chunk goes in, and commitments, decisions and next steps come out as JSON (see [docs/design.md](../docs/design.md), step 6).

| File | Content |
|---|---|
| `task.md` | Task description to paste into the training platform as the task prompt |
| `train.jsonl` | 40 training examples, 8 per language |
| `test.jsonl` | 20 held-out examples, 4 per language |

Languages: English (`en`), German (`de`), French (`fr`), Spanish (`es`), Brazilian Portuguese (`pt`).

## Format

One JSON object per line:

```
{"lang":"de","input":"Name: ...\nName: ...","output":"{\"items\":[...]}"}
```

`input` is a transcript chunk of 6 to 14 lines. `output` is the expected model answer, a JSON string in the schema from `task.md`. If the platform uses other field names, map `input` and `output` to them on upload.

Each language's training set includes at least one chunk with no items, one with a hypothetical that must be ignored, one with a withdrawn commitment, one with several items of different types and one with a relative date. Every evidence quote and every due phrase is a verbatim substring of its input.

## All data is fictional

Every person, company and conversation in these files was invented for this repository. There are no real people, brands, customers or recordings. Place names appear only as setting.

## How the test set is used

`test.jsonl` is held out: it is used only for evaluation, never for training or as a prompt example. It uses different scenarios and speaker names from `train.jsonl`. Each language has at least one chunk with no items and one tricky chunk (a withdrawn commitment, a reversed decision, maybes next to firm promises).

The same 20 chunks run through three models: the base small model before fine-tuning, the fine-tuned model, and a large cloud model (Gemini) as the reference. Each model's output is compared with the expected output for valid JSON, items found, wrong items and missed items, alongside latency and cost per 1,000 conversations.
