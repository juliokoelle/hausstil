---
name: qlykr-on-brand
description: "Use before creating anything Qlykr shows to the outside world: copy, slides, pages, emails, graphics and code. Gives Qlykr's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for Qlykr

Brand v1.2. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-primary); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-primary font-heading text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-primary`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Signal Blue `#2630e0`, `--color-secondary` Deep Blue `#1f28cc`, `--color-background` Paper White `#f8f9ff`, `--color-surface` Ice `#e9ebff`, `--color-surface-2` Midnight `#0b0f5c`, `--color-danger` Blush `#ffd6db`. The same colors by name: `--color-signal-blue`, `--color-deep-blue`, `--color-paper-white`, `--color-ice`, `--color-midnight`, `--color-blush`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- Qlykr is a light brand, and the files set `color-scheme: light`. It has no dark mode: if you need one, ask a person instead of inventing it.
- Type: `--font-display` Chakra Petch, `--font-heading` Chakra Petch, `--font-body` Geist, `--font-mono` ui-monospace. Load Chakra Petch and Geist yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-display`, `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 24, 32, 48, 64, 96 px (`--space-4` to `--space-96`) on a 8px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-6`, `p-8`, `p-12`, `p-16`, `p-24`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 6px, `--radius-md` 8px, `--radius-lg` 12px (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`).
- Motion: `--ease-soft-weich` `cubic-bezier(0.22, 1, 0.36, 1)`, `--ease-out-raus` `cubic-bezier(0.16, 1, 0.3, 1)`, `--duration-instant` 150ms, `--duration-base` 200ms, `--duration-settle` 250ms, `--duration-panel` 350ms. Things settle fast and softly: short ease-out moves of 150 to 250 ms on the soft curve, panels up to 350 ms, nothing bounces. In Tailwind: `ease-soft-weich` for a curve, `duration-(--duration-instant)` for a duration; a bare `transition` already uses `--ease-soft-weich` and `--duration-instant`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: not in this repository; the website shows it at `https://www.qlykr.com/brand/qlykr-crt-blau.png`. Never redraw or retype it.
- Mascot Tick: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Calm** `brand/mascot/states/1-calm.png`: At rest on a page.
  - **Building** `brand/mascot/states/2-building.png`: While a preview renders.
  - **Ready** `brand/mascot/states/3-ready.png`: When the preview is done.
  - **Waiting** `brand/mascot/states/4-waiting.png`: While the person is asked something, such as a style.
  - **Error** `brand/mascot/states/5-error.png`: When a site cannot be read or a payment fails.
  - **Rest** `brand/mascot/states/6-rest.png`: When nothing has happened for a while.
  How many per view, the smallest size and where Tick never appears: `brand/mascot-concept.md`.
- Pictures of Qlykr, already in the brand; use them as they are:
  - What Qlykr builds from your website: `brand/visuals/qlykr-sheet.svg`
  - From your domain to a finished video: `brand/visuals/qlykr-flow.svg`
  - Who uses Qlykr for what: `brand/visuals/qlykr-who.svg`
  - Where Qlykr is based: `brand/visuals/qlykr-map.svg`

## Words

Write like this: direct, concrete, transparent, plain-spoken.

- No hype or AI buzzwords such as revolutionary, magic or cutting-edge.
- Never give a price without what it includes.
- No exclamation marks or emoji.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Headlines are two beats of at most 4 words each, each ending in a period, set in Chakra Petch 700 at 36px or larger. (chosen by a person in v1.0)
- Cards list exactly three facts as bullets, each with a number (time, price or format), at 16px padding and 8px between items. (chosen by a person in v1.0)
- Corners stay small and sharp: 3px on badges, 6px on inputs and tabs, 8px on buttons, at most 12px on panels; no pills. (chosen by a person in v1.0)
- Key cards are filled #2630e0 edge to edge with #f8f9ff text and a #f8f9ff button with a #2630e0 label. (chosen by a person in v1.0)
- Use Signal Blue #2630e0 as the only brand hue: headlines, text on Paper White #f8f9ff, buttons, links and borders. Never add a second hue.
- Primary buttons are #2630e0 with #f8f9ff text and 8px radius; on blue grounds invert them to #f8f9ff with #2630e0 text.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
