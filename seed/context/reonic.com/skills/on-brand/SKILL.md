---
name: reonic-on-brand
description: "Use before creating anything Reonic shows to the outside world: copy, slides, pages, emails, graphics and code. Gives Reonic's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for Reonic

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-primary); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-primary font-heading text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-primary`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Carbon Ink `#1b1d20`, `--color-secondary` Warm Espresso `#2d1800`, `--color-accent` Solar Amber `#ee8038`, `--color-background` Warm Paper `#fdfdfb`, `--color-surface` Pure White `#ffffff`, `--color-border` Mist Hairline `#e5e7eb`. The same colors by name: `--color-carbon-ink`, `--color-warm-espresso`, `--color-solar-amber`, `--color-warm-paper`, `--color-pure-white`, `--color-mist-hairline`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- Reonic is a light brand, and the files set `color-scheme: light`. It has no dark mode: if you need one, ask a person instead of inventing it.
- Type: `--font-heading` GeistSans, `--font-body` GeistSans, `--font-display` Reonic Noto Serif. Load GeistSans (or Geist Sans) and Reonic Noto Serif yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 20, 24, 32, 48, 64, 96 px (`--space-4` to `--space-96`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-5`, `p-6`, `p-8`, `p-12`, `p-16`, `p-24`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 6px, `--radius-md` 10px, `--radius-lg` 16px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-standard` `cubic-bezier(0.4, 0, 0.2, 1)`, `--ease-enter` `cubic-bezier(0, 0, 0.2, 1)`, `--duration-fast` 150ms, `--duration-normal` 200ms, `--duration-slow` 300ms, `--duration-emphasis` 500ms. Crisp, utilitarian micro-interactions anchored at 150ms with smooth deceleration so software controls feel immediate and dependable. In Tailwind: `ease-standard` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-standard` and `--duration-fast`.
- Material: grain; how it is built is in `brand/guideline.md`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: `brand/logo.svg`, made for light backgrounds. Place the file as it is: never redraw, recolor, stretch or retype it.
- Mascot Reno: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Ready** `brand/mascot/states/1-ready.png`: Waiting for an installer command in the AI composer or WhatsApp thread.
  - **Scanning** `brand/mascot/states/2-scanning.png`: Processing drone photogrammetry, 3D roof geometry, or PV yield calculations.
  - **Moving** `brand/mascot/states/3-moving.png`: An autonomous agent is actively following up on a lead, updating the CRM, or scheduling a site visit.
  - **Confirmed** `brand/mascot/states/4-confirmed.png`: A customer signs a solar proposal, a grid registration submits, or an agent completes a task.
  - **Blocked** `brand/mascot/states/5-blocked.png`: Missing roof measurements, rejected paperwork, or a workflow step requires human installer input.
  - **Quiet** `brand/mascot/states/6-quiet.png`: Background sync is idle, notifications are snoozed, or the workspace is in off-hours standby.
  How many per view, the smallest size and where Reno never appears: `brand/mascot-concept.md`.
- Pictures of Reonic, already in the brand; use them as they are:
  - Reonic AI Operating System Overview: `brand/visuals/reonic-product-sheet.svg`
  - How Reonic Runs Installer Projects: `brand/visuals/reonic-project-workflow.svg`
  - Reonic Position in Renewable Energy Software: `brand/visuals/renewable-software-market-matrix.svg`
  - Reonic Headquarters and Target Markets: `brand/visuals/reonic-geographic-footprint.svg`
  - Reonic Milestones From Founding to 2026: `brand/visuals/reonic-company-milestones.svg`
  - Who Uses Reonic Across Renewable Projects: `brand/visuals/reonic-user-network.svg`

## Words

Write like this: pragmatic, direct, empowering, workflow-grounded.

- Do not open with abstract climate-tech manifestos or vague enterprise buzzwords disconnected from daily installer work.
- Do not treat AI as an unexplained magic box; always specify the concrete task automated.
- Do not write multi-clause bureaucratic sentences when a short action statement works.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Lead with strong action verbs, highlight speed and competitive edge, and use confident, forward-leaning phrasing without hedging. (chosen by a person in v1.0)
- Render only headline, subheadline, and CTA with 0 bullets, generous vertical spacing (at least 24px between blocks), and card padding of 32px or more. (chosen by a person in v1.0)
- Apply border-radius: 20px to 24px on the card container and border-radius: 9999px (full pill) on the CTA button. (chosen by a person in v1.0)
- Use white or light neutral (#FFFFFF or #F8FAFC) for the card background, dark charcoal (#0F172A) for text, and apply the brand color only to the CTA button. (chosen by a person in v1.0)
- Use #fdfdfb for primary light page canvases and #1b1d20 for dark contrast sections and primary pill CTA buttons; do not introduce near-duplicate off-whites such as #fbfaf7 or #f7f5ef.
- Default interactive transitions to 150ms with cubic-bezier(0.4, 0, 0.2, 1), extending to 300ms only for larger panels or state reveals.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
