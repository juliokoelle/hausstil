---
name: distillabs-on-brand
description: "Use before creating anything distil labs shows to the outside world: copy, slides, pages, emails, graphics and code. Gives distil labs's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for distil labs

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-text); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-text font-heading text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-text`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Ice Blue `#99c7ff`, `--color-secondary` Deep Navy `#142038`, `--color-accent` Ember Coral `#eb6748`, `--color-background` Obsidian Canvas `#10131b`, `--color-surface` Slate Surface `#1c1f26`, `--color-text` Pure Ink `#ffffff`, `--color-muted` Muted Ash `#a3a3a3`, `--color-border` Grid Hairline `#282b32`. The same colors by name: `--color-obsidian-canvas`, `--color-slate-surface`, `--color-deep-navy`, `--color-ice-blue`, `--color-ember-coral`, `--color-pure-ink`, `--color-muted-ash`, `--color-grid-hairline`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- distil labs is a dark brand, and the files set `color-scheme: dark`. It has no light mode: if you need one, ask a person instead of inventing it.
- Type: `--font-heading` PP Neue Machina-dd47409f0955f9fa, `--font-body` TT Commons Classic-2942f37aa6c881be, `--font-mono` ui-monospace. Load PP Neue Machina-dd47409f0955f9fa and TT Commons Classic-2942f37aa6c881be yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 22, 32, 48, 72 px (`--space-4` to `--space-72`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-5.5`, `p-8`, `p-12`, `p-18`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 4px, `--radius-md` 14px, `--radius-lg` 14px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-default` `cubic-bezier(0.4, 0, 0.2, 1)`, `--ease-standard` `ease`, `--ease-exit` `ease-out`, `--ease-emphasized` `cubic-bezier(0.6, 0.1, 0.2, 1)`, `--duration-fast` 150ms, `--duration-base` 200ms, `--duration-moderate` 350ms, `--duration-slow` 450ms. Crisp, utilitarian 150ms–200ms state transitions paired with calm orbital motion that reinforces technical precision without visual distraction. In Tailwind: `ease-default` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-default` and `--duration-fast`.
- Material: grain; how it is built is in `brand/guideline.md`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: `brand/logo.svg`, made for dark backgrounds. Place the file as it is: never redraw, recolor, stretch or retype it.
- Mascot Tilo: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Idle** `brand/mascot/states/1-idle.png`: Default resting state when a hosted or self-hosted specialist endpoint is healthy or a workspace awaits traces.
  - **Ingesting** `brand/mascot/states/2-ingesting.png`: Streaming raw production traces or generating curated synthetic training sets prior to fine-tuning.
  - **Distilling** `brand/mascot/states/3-distilling.png`: The auto-research agent is actively post-training, quantizing weights, or running an 80-minute retrain loop.
  - **Evaluating** `brand/mascot/states/4-evaluating.png`: Running empirical benchmark comparisons between the candidate small language model and the frontier API it replaces.
  - **Verified** `brand/mascot/states/5-verified.png`: A specialist model clears target accuracy, latency, and cost thresholds and is ready to deploy or export.
  - **Blocked** `brand/mascot/states/6-blocked.png`: Trace ingestion fails schema checks, eval accuracy regresses below threshold, or an endpoint returns an error.
  How many per view, the smallest size and where Tilo never appears: `brand/mascot-concept.md`.
- Pictures of distil labs, already in the brand; use them as they are:
  - distil labs Platform core capabilities: `brand/visuals/distil-labs-platform-sheet.svg`
  - How distil labs builds specialist models: `brand/visuals/distil-labs-post-training-flow.svg`
  - distil labs versus frontier LLM APIs: `brand/visuals/specialist-slm-positioning-matrix.svg`
  - distil labs headquarters and ecosystem in Berlin: `brand/visuals/distil-labs-berlin-hub-map.svg`
  - Teams and workloads powered by distil labs: `brand/visuals/distil-labs-customers-use-cases.svg`

## Words

Write like this: empirical, direct, engineering-first, unsentimental, confident.

- Never capitalize the brand name as 'Distil Labs' or 'DistilLabs'.
- Avoid vague AI hype adjectives like 'magical', 'revolutionary', or 'next-gen' without benchmark evidence.
- Do not obscure pricing or evaluation assumptions; state hardware, token counts, and test caveats openly.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Lead headlines with strong action verbs and explicitly highlight replacing frontier LLMs with faster, cheaper specialists. (chosen by a person in v1.0)
- Render 0 bullet points, keep total card copy under 25 words, and apply at least 32px internal card padding. (chosen by a person in v1.0)
- Set card container border-radius to 20px-24px and CTA button border-radius to 12px or 9999px. (chosen by a person in v1.0)
- Set card background to neutral (#FFFFFF or #F8FAFC) with dark neutral text and apply the brand color exclusively to the CTA button fill. (chosen by a person in v1.0)
- Use #10131b for the base page canvas, #1c1f26 for elevated card surfaces, and 1px #282b32 borders instead of drop shadows to define hierarchy.
- Style primary CTA pills with #99c7ff fill and #10131b text, and secondary outlined CTA pills with transparent fill, 1px #99c7ff border, and #ffffff text.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
