---
name: cortea-on-brand
description: "Use before creating anything Cortea shows to the outside world: copy, slides, pages, emails, graphics and code. Gives Cortea's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for Cortea

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-primary); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-primary font-heading text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-primary`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Charcoal Ink `#151514`, `--color-secondary` Audit Forest `#193c24`, `--color-accent` Ledger Navy `#163449`, `--color-background` Paper Ivory `#fdfcf8`, `--color-surface` Warm Stone `#f1f0ed`, `--color-surface-2` Parchment Beige `#f6f1e0`, `--color-muted` Graphite Muted `#5b5a58`. The same colors by name: `--color-charcoal-ink`, `--color-audit-forest`, `--color-ledger-navy`, `--color-paper-ivory`, `--color-warm-stone`, `--color-parchment-beige`, `--color-graphite-muted`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- Cortea is a light brand, and the files set `color-scheme: light`. It has no dark mode: if you need one, ask a person instead of inventing it.
- Type: `--font-heading` Tiempos Text, `--font-body` ABC Diatype, `--font-mono` ABCDiatype Mono. Load Tiempos Text and ABC Diatype and ABCDiatype Mono yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 8, 12, 16, 24, 36, 48, 64, 80, 112, 160 px (`--space-8` to `--space-160`) on a 4px grid (`--space-unit`). In Tailwind they are `p-2`, `p-3`, `p-4`, `p-6`, `p-9`, `p-12`, `p-16`, `p-20`, `p-28`, `p-40`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 6px, `--radius-md` 10px, `--radius-lg` 16px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-standard` `ease`, `--duration-fast` 100ms, `--duration-base` 200ms, `--duration-moderate` 300ms, `--duration-menu` 400ms. Use brisk, restrained ease transitions (100–300ms for interactive controls and 400ms for navigation drawers) that reinforce institutional precision without playful bounce. In Tailwind: `ease-standard` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-standard` and `--duration-fast`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: `brand/logo.svg`, made for light backgrounds. Place the file as it is: never redraw, recolor, stretch or retype it.
- Mascot Teo: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Calm** `brand/mascot/states/1-calm.png`: The engagement workspace is open and idle with no active review or unresolved agent action.
  - **Reading** `brand/mascot/states/2-reading.png`: An Audit Quality Agent is actively cross-checking financial statements, trial balances, or disclosure notes.
  - **Noting** `brand/mascot/states/3-noting.png`: An agent surfaces a figure mismatch, missing disclosure, or logic-path exception for auditor review.
  - **Aligned** `brand/mascot/states/4-aligned.png`: A review pass completes with every checked figure and disclosure reconciled to verifiable source documents.
  - **Waiting** `brand/mascot/states/5-waiting.png`: Execution pauses pending auditor sign-off, firm methodology selection, or engagement access clearance.
  - **Blocked** `brand/mascot/states/6-blocked.png`: A source file is unreadable, incomplete, or falls outside permitted engagement confidentiality boundaries.
  How many per view, the smallest size and where Teo never appears: `brand/mascot-concept.md`.
- Pictures of Cortea, already in the brand; use them as they are:
  - Cortea Audit Quality Agents capabilities: `brand/visuals/audit-quality-agents-sheet.svg`
  - How Cortea supports audit review workflows: `brand/visuals/cortea-audit-workflow.svg`
  - Cortea headquarters and audit expansion markets: `brand/visuals/cortea-markets-map.svg`
  - Cortea founding and funding milestones: `brand/visuals/cortea-milestones-timeline.svg`
  - Audit teams and firms using Cortea: `brand/visuals/cortea-users-network.svg`

## Words

Write like this: authoritative, precise, calm, transparent, standards-driven.

- Never claim or imply that AI replaces human auditors or professional judgement.
- Avoid hyperbolic AI buzzwords, exclamation marks, or promotional startup slang.
- Never suggest client or engagement data is used to train AI models.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Write copy in plain, matter-of-fact sentences with no exclamation marks, hype adjectives, or superlatives. (chosen by a person in v1.0)
- Include 0 bullet points, keep subcopy to one sentence under 16 words, and maintain at least 32px internal card padding. (chosen by a person in v1.0)
- Set outer card, button, and all inner element border-radius values strictly to 0px. (chosen by a person in v1.0)
- Use a neutral card background (#FFFFFF or #F8FAFC) with dark neutral text, applying the brand color exclusively to the CTA button fill. (chosen by a person in v1.0)
- Use Paper Ivory (#fdfcf8) as the default page canvas, alternating with Warm Stone (#f1f0ed) and Parchment Beige (#f6f1e0) for secondary and tertiary sections instead of pure white or cool grays.
- Style primary CTAs and primary copy in Charcoal Ink (#151514) with #fdfcf8 inverted text, reserving Audit Forest (#193c24) and Ledger Navy (#163449) for announcement banners and deep editorial accent blocks.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
