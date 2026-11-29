---
name: f13-on-brand
description: "Use before creating anything F13 shows to the outside world: copy, slides, pages, emails, graphics and code. Gives F13's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for F13

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-primary); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-primary font-heading text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-primary`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Ink Black `#000000`, `--color-accent` Signal Yellow `#ffcf22`, `--color-background` Canvas White `#ffffff`, `--color-surface` Drafting Gray `#f0f0f0`, `--color-border` Hairline Gray `#8c8c8c`, `--color-danger` Alert Red `#ff1f17`. The same colors by name: `--color-ink-black`, `--color-canvas-white`, `--color-drafting-gray`, `--color-hairline-gray`, `--color-signal-yellow`, `--color-alert-red`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- F13 is a light brand, and the files set `color-scheme: light`. It has no dark mode: if you need one, ask a person instead of inventing it.
- Type: `--font-heading` saans, `--font-body` saans, `--font-mono` ui-monospace. Load saans yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-display`, `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 24, 32, 48, 64 px (`--space-4` to `--space-64`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-6`, `p-8`, `p-12`, `p-16`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 0px, `--radius-md` 0px, `--radius-lg` 0px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-ui-out` `ease-out`, `--ease-expo-out` `cubic-bezier(0.16, 1, 0.3, 1)`, `--ease-standard` `cubic-bezier(0.4, 0, 0.2, 1)`, `--duration-fast` 150ms, `--duration-base` 200ms, `--duration-medium` 300ms, `--duration-slow` 600ms, `--duration-showcase` 900ms. Interactive controls snap cleanly in 150-200ms with ease-out curves, while showcased vector transitions settle smoothly over 600-900ms using an exponential ease-out curve. In Tailwind: `ease-ui-out` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-ui-out` and `--duration-fast`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: not in this repository. Ask a person for the file; never draw or retype it.
- Mascot Otto: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Calm** `brand/mascot/states/1-calm.png`: Default idle state in empty workspaces, documentation headers, and resolved screens.
  - **Working** `brand/mascot/states/2-working.png`: Active vector compilation while the model generates structured SVG coordinates.
  - **Exact** `brand/mascot/states/3-exact.png`: A generated graphic compiles cleanly to spec or passes design-system verification.
  - **Inspecting** `brand/mascot/states/4-inspecting.png`: Parsing an uploaded design system, inspecting SVG DOM nodes, or awaiting clarification on ambiguous data constraints.
  - **Fault** `brand/mascot/states/5-fault.png`: Schema validation fails, prompt data conflicts, or an API request returns an error.
  - **Standby** `brand/mascot/states/6-standby.png`: Extended workspace inactivity, disconnected sessions, or collapsed background panels.
  How many per view, the smallest size and where Otto never appears: `brand/mascot-concept.md`.
- Pictures of F13, already in the brand; use them as they are:
  - F13 Vector Graphics AI Models product sheet: `brand/visuals/f13-vector-models-product-sheet.svg`
  - How F13 Vector Graphics AI Models work: `brand/visuals/f13-vector-generation-workflow.svg`
  - Map of F13 headquarters in Berlin, Germany: `brand/visuals/f13-berlin-headquarters-map.svg`
  - Who uses F13 Vector Graphics AI Models: `brand/visuals/f13-users-and-applications-network.svg`

## Words

Write like this: precise, matter-of-fact, technical, understated, confident.

- Never use exclamation marks, hype superlatives ("revolutionary", "magical"), or casual startup slang.
- Do not describe outputs as expressive art or approximations; frame them as accurate, modifiable visual structures.
- Avoid verbose marketing fluff when two crisp declarative sentences state the full fact.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Keep copy understated and literal: use 0 exclamation marks, avoid superlatives, and describe capabilities with plain verbs like 'builds' and 'generate'. (chosen by a person in v1.0)
- Render 0 bullet points, limit the subheadline to 1 sentence under 12 words, and apply at least 32px of internal card padding. (chosen by a person in v1.0)
- Set the card border-radius to 0px, set the CTA button border-radius to 0px, and frame the card with a 1px solid sharp-cornered border. (chosen by a person in v1.0)
- Use neutral card colors (#FFFFFF or #F7F7F8 background and #111111 text) and apply the brand color exclusively to the CTA button fill. (chosen by a person in v1.0)
- Use #ffffff for the primary canvas, #000000 for primary typography and icons, #8c8c8c for 1px hairline borders and muted copy, and reserve #ffcf22 strictly for primary CTAs and focal graphic highlights.
- Set all UI text in saans (fallback: ui-sans-serif, system-ui, sans-serif) at regular weight 400, using 24px (1.2 line-height, 0.24px letter-spacing) for h1/h2 headings and 12px (1.28 line-height) for body and button copy.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
