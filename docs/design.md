# inherit. (formerly Hausstil): design

Status: approved for the hackathon build, 28 Nov 2026
Event: Big Berlin Hack, Berlin, 28 to 29 Nov 2026 (submission Sun 14:00)
Team: Julio Koelle, Julien Schömann
Track: Qontext ("Brand as Software") or F13, chosen at submission. The product serves both: it fulfils the Qontext brief, and F13 generates every visual in it.

## 1. One line

Paste your company's URL and within a minute every agent has your brand. Tara, our assistant, turns every client conversation into a document that unmistakably comes from you, without the conversation leaving your laptop.

## 2. Problem

When anyone can produce more, taste is the differentiator. In most companies taste lives in a few heads or nowhere at all. Agents produce volume without the brand, and people choose between reviewing everything and watching the brand drift. (Qontext track brief, "Brand as Software".)

## 3. Users

Small companies, founders and agencies without a design team, whose people and agents send things to the outside world every day: proposals, follow-ups, one-pagers, landing pages.

## 4. What we build, in priority order

Every step ends in a demo we could show on its own. Later steps never block earlier ones.

### Step 1: Brand from a URL (core)

- Tavily extracts the site's content and key pages.
- A headless browser takes a screenshot and reads computed styles: colors, font families and sizes, spacing, radii, transition easing and duration.
- Gemini (multimodal) reads screenshot plus styles and writes the brand system: colors with roles, type scale, logo, tone of voice with do and don't, motion rules, imagery rules.
- Audit: the system separates intentional decisions from drift, for example "7 blues found, 2 look intentional, 5 look like drift. Keep the 2?"
- A live log narrates each step while it runs.

### Step 2: Mascot and Brand Home

- Gemini generates a mascot that fits the brand: one character, three expressions, a short personality. If F13 can turn it into a clean SVG, we animate its parts with the easing curves read from the site's CSS, so the mascot moves the way the brand's website moves.
- Brand Home is the showroom: cards for Guideline, Mascot, Applications, Audit, Versions. Every graphic in it is an F13 vector: color plates, type specimens, flyers, one-pager, diagrams. No static images.
- Every change creates a new version (v1.0, v1.1, ...).
- Living vectors: because every graphic is an editable SVG, a change to the brand ("bolder", "warmer") re-renders the whole showroom in place.

### Step 3: Brand in action

- Brand MCP server with four tools: `get_brand`, `check_output`, `list_assets`, `record_correction`. The brand also exports as a skill file for coding agents.
- Checker: colors, fonts and contrast are checked deterministically. Tone and coherence are judged by Gemini with a confidence score. Below a threshold the output is marked "needs a human".
- Corrections become rules: when a user corrects an output, the system writes a new rule into the brand (source "corrected") and bumps the version. The brand maintains itself.

### Step 4: Tara, from conversation to on-brand follow-up

- Recording in the browser. Speech-to-text runs locally (whisper.cpp).
- A local model extracts commitments, decisions and next steps, each with the sentence and timestamp it comes from. A counter shows cloud cost: 0.00.
- "Create follow-up": Gemini writes the text in the brand's tone, F13 lays out the one-pager as SVG, we convert it to PDF, the checker runs over it.
- Nothing leaves without a yes: Tara asks before sending, then offers the PDF or a link.

### Step 5: Taste by choice

- Three A/B questions for people who cannot name their design language: calm or loud tone, round or sharp shapes, dense or airy layout.
- Each choice becomes a rule with source "chosen".

### Step 6: measured cost, local model against Gemini

- Task: transcript chunk in, JSON list of commitments, decisions and next steps out. Languages: English, German, French, Spanish, Portuguese.
- The local model slot runs an open small model (Gemma via Ollama), no fine-tuning during the hackathon.
- Evaluation on a held-out set of fictional conversations: local model and Gemini side by side, accuracy, latency and cost per 1,000 conversations.
- Fine-tuning a task-specific small model is a follow-up after the hackathon.

### Step 7: Tara's voice with Gradium

- After the conversation Tara speaks the summary.
- Required while it is unclear whether track partners count toward the four partner technologies. Stop point Sun 10:30 once that is settled.

## 5. Out of scope

Full marketing website, click prototype, video, a brand editor with many fields, user accounts, cloud database, 2FA.

## 6. Architecture

```
Browser UI (Next.js, runs on localhost)
  |
  |-- Brand pipeline: Tavily -> headless browser (screenshot + styles) -> Gemini -> Brand JSON -> audit
  |-- Brand store: SQLite, one row per brand version
  |-- Mascot: Gemini image model
  |-- Applications: F13 (SVG) -> PDF; hero section built by any agent through the MCP
  |-- Checker: deterministic checks + Gemini judgment with confidence
  |-- Tara: recording -> whisper.cpp (local) -> local model slot (Gemma via Ollama) -> follow-up
  |-- Voice: Gradium TTS
  |
Brand MCP server (stdio) reading the same brand store
```

Units and their single job:

| Unit | Job | Depends on |
|---|---|---|
| `extract` | URL to raw signals (content, screenshot, styles) | Tavily, headless browser |
| `brand` | raw signals to Brand JSON plus audit | Gemini |
| `store` | save and version brands | SQLite |
| `mascot` | Brand JSON to mascot images | Gemini |
| `render` | Brand JSON plus content to SVG and PDF | F13 |
| `check` | output plus Brand JSON to findings with confidence | Gemini |
| `mcp` | expose brand and checker to agents | store, check |
| `tara` | audio to commitments to follow-up | whisper.cpp, local model, render |
| `voice` | text to speech | Gradium |

## 7. Data model

A brand is one JSON document per version:

- `identity`: name, one line, audience, source URL
- `tokens`: colors (hex, role, usage), typography (families, scale, weights), spacing, radii, motion (easing, durations)
- `assets`: logo variants, mascot images, imagery examples
- `voice`: traits, do, don't, example sentences
- `rules`: each with `text`, `source` (extracted, chosen, corrected), `confidence`, `since_version`
- `examples`: exemplary work
- `audit`: findings (intentional, drift, conflict) with evidence
- `version`, `parent_version`, `created_at`

The same shape works for a two-person startup and for a company with sub-brands: a sub-brand is a brand with `extends` pointing to its parent.

## 8. Partner technologies

| Partner | Role |
|---|---|
| Google DeepMind (Gemini) | Brand analysis from screenshot and styles, mascot, checker, follow-up text, comparison baseline |
| Tavily | Website extraction |
| F13 | On-brand SVG documents |
| Gradium | Tara's voice |
| Aikido | Security scanning from the first commit |

## 9. Failure handling

- Site blocks the crawler or the headless browser: fall back to Tavily content only and say which signals are missing. Five tested URLs are cached for the demo.
- Gemini returns invalid JSON: validate against the schema, retry once with the validation error, then show partial results.
- F13 unavailable: render the same layout from our own SVG template filled with brand tokens.
- Local model too slow or wrong: show the comparison as measured, let Gemini handle extraction when online.
- No network during the conversation: recording, transcription and extraction keep working, follow-up waits.

## 10. Testing and evaluation

- Five test URLs of different kinds (small startup, large brand, the event's partners), each checked by hand against the generated guideline.
- Schema tests for Brand JSON and for every tool of the MCP server.
- Checker: a small set of on-brand and off-brand outputs with expected results.
- Extraction model: held-out set per language, scored for exact commitments found, wrong ones and missed ones.

## 11. Security

- Aikido connected to the repository from the first day; the final report screenshot goes into the submission.
- gitleaks runs before every commit (`.githooks/pre-commit`). API keys only in `.env`, never in the repository.
- Few dependencies, current versions.
- Audio and transcript stay on the machine. Only approved commitments go to cloud models.

## 12. Demo (5 minutes)

1. Problem in one sentence.
2. Live: paste a judge's company URL. Log runs, audit finds drift, a judge answers one A/B question, guideline and mascot appear.
3. Claude Code builds a hero section through the MCP. The checker catches an off-brand draft and asks for a human.
4. Wi-Fi off, 30 seconds of conversation with the jury, commitments appear at 0.00. Wi-Fi on, the on-brand one-pager appears, Tara asks, we confirm.
5. Numbers: local model against Gemini, cost per 1,000 conversations.
6. Closing line, the mascot waves.

## 13. Open questions

- Do track partners (F13) and Aikido count toward the four partner technologies?
- Which Gemini model fits each task: decided after listing the available models with our key.
- F13 API details: taken from the event channel.
- Does Qontext offer an API we could push the brand into?
