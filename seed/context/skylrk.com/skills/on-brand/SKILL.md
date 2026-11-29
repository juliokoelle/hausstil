---
name: skylrk-on-brand
description: "Use before creating anything SKYLRK shows to the outside world: copy, slides, pages, emails, graphics and code. Gives SKYLRK's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for SKYLRK

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-text); font-family: var(--font-heading);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-text font-heading text-h2 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-text`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Slate Blue `#677f90`, `--color-background` Sky Mist `#f7fcff`, `--color-surface` Baby Blue `#f1f5f7`, `--color-text` Cloud White `#fbfbfb`, `--color-muted` Steel Mist `#b3bfc7`. The same colors by name: `--color-slate-blue`, `--color-cloud-white`, `--color-sky-mist`, `--color-baby-blue`, `--color-steel-mist`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- SKYLRK is a light brand, and the files set `color-scheme: light`. It has no dark mode: if you need one, ask a person instead of inventing it.
- Type: `--font-heading` Suisse Intl, `--font-mono` Suisse Intl Mono. Load Suisse Intl and Suisse Intl Mono yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-h2`, `--text-h3`, `--text-body`, each with its line height, letter spacing and weight beside it (`--text-h2--line-height`); in Tailwind, `text-h2` sets all four.
- Spacing: the steps 4, 8, 12, 16, 24, 32, 48 px (`--space-4` to `--space-48`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-6`, `p-8`, `p-12`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 4px, `--radius-md` 8px, `--radius-lg` 22px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-out` `cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out` `cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-in-out-smooth` `cubic-bezier(0.76, 0, 0.24, 1)`, `--ease-in` `cubic-bezier(0.4, 0, 1, 1)`, `--duration-fast` 150ms, `--duration-normal` 200ms, `--duration-medium` 250ms, `--duration-slow` 350ms, `--duration-nav` 400ms. Navigation and spatial surfaces glide smoothly into place with an exponential ease-out over 350–400ms while utility controls respond crisply in 150–200ms. In Tailwind: `ease-out` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-out` and `--duration-fast`.
- Material: liquid glass and grain; how it is built is in `brand/guideline.md`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: `brand/logo.svg`, made for dark backgrounds. Place the file as it is: never redraw, recolor, stretch or retype it.
- Mascot Loft: `brand/mascot/candidates/r1-2.png`.
  Show the state that fits the moment:
  - **Calm** `brand/mascot/states/1-calm.png`: Default storefront rest, empty cart drawer, or completed waitlist signup.
  - **Waiting** `brand/mascot/states/2-waiting.png`: Pre-drop countdown screen, release queue hold, or page load.
  - **Listening** `brand/mascot/states/3-listening.png`: Lifestyle audio drops such as wired earbuds or promo video previews.
  - **Packed** `brand/mascot/states/4-packed.png`: Order confirmation, READY TO SHIP status, or dispatch tracking view.
  - **Closed** `brand/mascot/states/5-closed.png`: Storefront locked between numbered drops or item marked SOLD OUT.
  - **Offline** `brand/mascot/states/6-offline.png`: 404 page, expired release link, or interrupted connection.
  How many per view, the smallest size and where Loft never appears: `brand/mascot-concept.md`.
- Pictures of SKYLRK, already in the brand; use them as they are:
  - SKYLRK footwear product sheet: `brand/visuals/skylrk-footwear-sheet.svg`
  - How a SKYLRK product drop works: `brand/visuals/skylrk-drop-flow.svg`
  - SKYLRK positioning against named alternatives: `brand/visuals/skylrk-competitive-matrix.svg`
  - SKYLRK headquarters location in California: `brand/visuals/skylrk-headquarters-map.svg`
  - SKYLRK brand milestones from 2023 to 2026: `brand/visuals/skylrk-milestones-timeline.svg`
  - Who uses SKYLRK apparel and footwear: `brand/visuals/skylrk-audience-network.svg`

## Words

Write like this: minimal, utilitarian, enigmatic, drop-driven.

- Avoid: Write explanatory marketing paragraphs or brand manifestos on storefront surfaces.
- Avoid: Use exclamation marks, promotional urgency clichés, or playful emojis in web UI copy.
- Avoid: Mix conversational sentence-case slogans with technical monospace labels.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Use neutral, factual language with zero exclamation marks, no superlatives, and sentence-case copy. (chosen by a person in v1.0)
- Restrict card content to headline, single-sentence subhead, and CTA with 0 bullets and padding >= 32px. (chosen by a person in v1.0)
- Set border-radius to >= 20px on the card container and 9999px on the CTA button. (chosen by a person in v1.0)
- Fill 100% of the card background with the primary brand color and pair it with high-contrast text and inverted CTA styling (>= 4.5:1 contrast ratio). (chosen by a person in v1.0)
- Use #fbfbfb (--color-white) for all foreground text, icons, and 1px hairline borders over dark or atmospheric backgrounds; never substitute pure #ffffff.
- Use #677f90 (--color-dark-blue) for text and numerals set against #fbfbfb or #f7fcff light surfaces, such as the cart counter badge and light utility buttons.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
