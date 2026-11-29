---
name: almedia-on-brand
description: "Use before creating anything Almedia shows to the outside world: copy, slides, pages, emails, graphics and code. Gives Almedia's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for Almedia

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-text); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-text font-display text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-text`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Electric Blue `#0021f3`, `--color-secondary` Steel Blue `#739ac2`, `--color-background` Pure White `#ffffff`, `--color-surface` Warm Alabaster `#f0efe9`, `--color-text` Deep Navy `#0c2a4b`, `--color-muted` Slate Gray `#676a71`, `--color-border` Mist Gray `#cccfd6`. The same colors by name: `--color-electric-blue`, `--color-steel-blue`, `--color-deep-navy`, `--color-pure-white`, `--color-warm-alabaster`, `--color-slate-gray`, `--color-mist-gray`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- Almedia is a light brand, and the files set `color-scheme: light`. It has no dark mode: if you need one, ask a person instead of inventing it.
- Type: `--font-display` Daimito Expanded, `--font-body` DM Sans. Load Daimito Expanded and DM Sans yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-display`, `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 20, 28, 32, 40, 64, 80, 120 px (`--space-4` to `--space-120`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-5`, `p-7`, `p-8`, `p-10`, `p-16`, `p-20`, `p-30`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 8px, `--radius-md` 12px, `--radius-lg` 24px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-default` `ease`, `--duration-fast` 200ms, `--duration-default` 250ms. Use crisp, utilitarian ease transitions of 200–250ms for hover states and interactive controls without decorative bounce or lag. In Tailwind: `ease-default` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-default` and `--duration-fast`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: `brand/logo.svg`, made for light backgrounds. Place the file as it is: never redraw, recolor, stretch or retype it.
- Mascot Lio: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Ready** `brand/mascot/states/1-ready.png`: Default resting state on onboarding headers, help drawers, and sign-off panels.
  - **Tracking** `brand/mascot/states/2-tracking.png`: Syncing postback events, calculating D30 ROAS forecasts, or verifying a Link SDK handshake.
  - **Converted** `brand/mascot/states/3-converted.png`: A campaign goes live, a milestone payout threshold clears, or an integration check passes.
  - **Focused** `brand/mascot/states/4-focused.png`: An advertiser view has no active offers yet or waits for a studio to configure a custom reward funnel.
  - **Alert** `brand/mascot/states/5-alert.png`: A campaign hits its daily cap, a tracking postback fails, or a compliance check needs attention.
  - **Paused** `brand/mascot/states/6-paused.png`: A campaign is manually paused, a scheduled maintenance window is active, or an account is offline.
  How many per view, the smallest size and where Lio never appears: `brand/mascot-concept.md`.
- Pictures of Almedia, already in the brand; use them as they are:
  - Freecash Flagship Product Overview: `brand/visuals/freecash-product-sheet.svg`
  - How Freecash Rewarded User Acquisition Works: `brand/visuals/freecash-rewarded-ua-flow.svg`
  - Almedia Market Position in Mobile User Acquisition: `brand/visuals/mobile-ua-competitive-matrix.svg`
  - Almedia Global Offices and Headquarters: `brand/visuals/almedia-global-office-map.svg`
  - Almedia Growth and Recognition Timeline: `brand/visuals/almedia-milestones-timeline.svg`
  - Almedia Ecosystem Users and Named Customers: `brand/visuals/almedia-customer-network.svg`

## Words

Write like this: confident, data-driven, direct, performance-focused, builder-minded.

- Don't rely on vague adtech buzzwords or hedged claims when verified client uplift numbers are available.
- Don't position rewards as cheap incentivized installs; frame them around long-term player loyalty and measurable LTV.
- Don't bury key benefits in dense prose; keep hero copy structured around a bold split headline and 3-point checkmark lists.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Lead headlines with strong action verbs, emphasize performance outcomes, and use confident, direct phrasing. (chosen by a person in v1.0)
- Display 1 headline, 1 subhead under 14 words, 1 CTA button, and 0 bullet points with at least 32px of internal padding. (chosen by a person in v1.0)
- Set the card container border-radius to 24px and the CTA button border-radius to 9999px. (chosen by a person in v1.0)
- Use a #FFFFFF or #F8FAFC card background with #0F172A text, reserving the primary brand color exclusively for the CTA button fill. (chosen by a person in v1.0)
- Use #ffffff as the default page canvas, #0c2a4b for primary typography and dark contrast bands, and reserve #0021f3 strictly for primary CTAs, brand marks, and bold hero wave graphics.
- Set all h1–h3 display headings in "Daimito Expanded", Arial, sans-serif at weight 600, applying -0.03em letter-spacing (-2.16px on 72px H1, -1.5px on 50px H2) and 1.1–1.2 line height.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
