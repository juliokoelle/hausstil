---
name: paypal-on-brand
description: "Use before creating anything PayPal shows to the outside world: copy, slides, pages, emails, graphics and code. Gives PayPal's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for PayPal

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-primary); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-primary font-heading text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-primary`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Ink Black `#000000`, `--color-accent` Action Blue `#0066ff`, `--color-background` Canvas White `#ffffff`, `--color-surface` Soft Tint `#f5f5f5`, `--color-muted` Muted Slate `#666666`, `--color-border` Hairline Gray `#cccccc`. The same colors by name: `--color-ink-black`, `--color-action-blue`, `--color-canvas-white`, `--color-soft-tint`, `--color-muted-slate`, `--color-hairline-gray`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- PayPal is a light brand, and the files set `color-scheme: light`. It has no dark mode: if you need one, ask a person instead of inventing it.
- Type: `--font-heading` system-ui, `--font-body` system-ui. Sizes: `--text-display`, `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 24, 32, 48, 64 px (`--space-4` to `--space-64`) on a 8px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-6`, `p-8`, `p-12`, `p-16`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 4px, `--radius-md` 8px, `--radius-lg` 12px (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`).
- Motion: `--ease-standard` `cubic-bezier(0.2, 0, 0, 1)`, `--duration-fast` 150ms, `--duration-base` 250ms. Motion should remain minimal, crisp, and utilitarian; no CSS motion tokens were measurable from the blocked page capture. In Tailwind: `ease-standard` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-standard` and `--duration-fast`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: not in this repository. Ask a person for the file; never draw or retype it.
- Mascot Palo: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Ready** `brand/mascot/states/1-ready.png`: Default resting state on wallet onboarding cards, helper entry points, and developer portal headers.
  - **Sending** `brand/mascot/states/2-sending.png`: Momentary state immediately after a user sends money, splits a pool, or taps to pay.
  - **Checking** `brand/mascot/states/3-checking.png`: Shown while tracking a package, pulling up merchant offers, or loading a fresh rewards summary.
  - **Settled** `brand/mascot/states/4-settled.png`: Shown once a payment lands, a direct deposit arrives, or cash back is credited to the wallet.
  - **Alert** `brand/mascot/states/5-alert.png`: Used only for benign, actionable wallet nudges such as an incoming money request or an expiring card—never for errors or security blocks.
  - **Waiting** `brand/mascot/states/6-waiting.png`: Shown on quiet empty states such as a fresh activity feed or an unstarted savings goal.
  How many per view, the smallest size and where Palo never appears: `brand/mascot-concept.md`.
- Pictures of PayPal, already in the brand; use them as they are:
  - PayPal Digital Wallet product sheet: `brand/visuals/paypal-digital-wallet-sheet.svg`
  - How PayPal Digital Wallet works: `brand/visuals/paypal-digital-wallet-flow.svg`
  - PayPal position in digital payments: `brand/visuals/digital-payments-competitive-matrix.svg`
  - PayPal United States headquarters map: `brand/visuals/paypal-headquarters-map.svg`
  - PayPal key company milestones: `brand/visuals/paypal-milestones-timeline.svg`
  - Who uses PayPal and for what: `brand/visuals/paypal-users-network.svg`

## Words

Write like this: direct, reassuring, action-oriented, accessible, pragmatic.

- Don't obscure fees, installment cadence, or credit-score impact behind vague marketing language.
- Don't use heavy banking jargon where everyday consumer phrasing is clearer ('Paid every two weeks', 'do-it-all digital wallet').
- Don't introduce higher-trust products like crypto or financing without immediately reinforcing privacy and user control.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Lead headlines and CTAs with strong action verbs and active voice; use confident, high-energy phrasing with zero hedging words. (chosen by a person in v1.0)
- Render exactly 1 headline, 1 subcopy under 12 words, 1 CTA button, 0 bullet points, and at least 32px internal card padding. (chosen by a person in v1.0)
- Set card container border-radius to 0px and CTA button border-radius to 2px, maintaining strict geometric edges throughout. (chosen by a person in v1.0)
- Use #FFFFFF or #F7F9FA for the card background with #111827 text, and apply PayPal brand blue (#003087 or #0070BA) exclusively to the CTA button fill. (chosen by a person in v1.0)
- Open consumer feature blocks with imperative or fragment headlines under 10 words focused on speed or simplicity (e.g., 'Send in seconds.', 'With $0 down.').
- Quantify consumer benefits with explicit figures and fee terms ('3% cash back', '1.5%', 'No sign-up fees or late fees') accompanied by numbered footnote markers for legal disclosures.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
