---
name: arbio-on-brand
description: "Use before creating anything Arbio shows to the outside world: copy, slides, pages, emails, graphics and code. Gives Arbio's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for Arbio

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-text); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-text font-display text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-text`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Pure White `#ffffff`, `--color-secondary` Graphite Control `#2f2f2f`, `--color-accent` Lime Highlight `#ddf299`, `--color-background` Obsidian Canvas `#161616`, `--color-surface` Charcoal Surface `#212121`, `--color-text` Deep Ink `#121212`, `--color-muted` Muted Ash `#939393`. The same colors by name: `--color-obsidian-canvas`, `--color-charcoal-surface`, `--color-graphite-control`, `--color-pure-white`, `--color-lime-highlight`, `--color-muted-ash`, `--color-deep-ink`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- Arbio is a dark brand, and the files set `color-scheme: dark`. It has no light mode: if you need one, ask a person instead of inventing it.
- Type: `--font-display` Haas Grot Disp, `--font-body` Inter Variable, `--font-mono` Monument Grotesk Mono. Load Haas Grot Disp and Inter Variable and Monument Grotesk Mono yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-display`, `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 20, 24, 32, 48, 64, 96 px (`--space-4` to `--space-96`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-5`, `p-6`, `p-8`, `p-12`, `p-16`, `p-24`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 6px, `--radius-md` 8px, `--radius-lg` 20px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-standard` `cubic-bezier(0.4, 0, 0.2, 1)`, `--ease-decelerate` `cubic-bezier(0, 0, 0.2, 1)`, `--duration-fast` 150ms, `--duration-medium` 300ms. Crisp, utilitarian transitions using a fast 150ms standard curve for interactive controls and a 300ms ease-out for larger reveals. In Tailwind: `ease-standard` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-standard` and `--duration-fast`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: `brand/logo.svg`, made for dark backgrounds. Place the file as it is: never redraw, recolor, stretch or retype it.
- Mascot Aro: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Calm** `brand/mascot/states/1-calm.png`: Default idle state across the Profit Pilot Dashboard and AI chat header when pricing, calendars, and check-ins are on track.
  - **Listening** `brand/mascot/states/2-listening.png`: A property owner types a question into the AI portal or an incoming guest inquiry arrives for instant translation.
  - **Calculating** `brand/mascot/states/3-calculating.png`: The Agentic Pricing engine or ROI calculator processes market rates, Booking.com demand signals, and forward yield forecasts.
  - **Ready** `brand/mascot/states/4-ready.png`: An apartment passes turnover prep, self-check-in codes are armed, or an automated pricing update publishes successfully.
  - **Welcoming** `brand/mascot/states/5-welcoming.png`: A traveler opens their digital arrival guide or a new owner completes apartment onboarding.
  - **Flagging** `brand/mascot/states/6-flagging.png`: A calendar conflict, unmapped PMS listing, or maintenance ticket needs quick review from the local team or owner.
  How many per view, the smallest size and where Aro never appears: `brand/mascot-concept.md`.
- Pictures of Arbio, already in the brand; use them as they are:
  - Arbio Full Service product overview: `brand/visuals/arbio-full-service-sheet.svg`
  - How Arbio Full Service works: `brand/visuals/arbio-full-service-flow.svg`
  - Arbio positioning in vacation rental management: `brand/visuals/vacation-rental-matrix.svg`
  - Arbio European headquarters and operating markets: `brand/visuals/arbio-europe-map.svg`
  - Who uses Arbio and for what: `brand/visuals/arbio-users-network.svg`

## Words

Write like this: direct, confident, pragmatic, hospitable, data-driven.

- Do not use bloated corporate jargon or vague buzzwords without explaining the concrete owner or guest benefit.
- Do not mix formal Sie and informal du forms within the same customer journey.
- Do not portray AI as cold or replacing hospitality—always pair automation with human teams and genuine guest care.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Use calm, plain phrasing with zero exclamation marks, superlatives, or urgent imperatives. (chosen by a person in v1.0)
- Include 0 bullet points, keep total card copy under 25 words, and apply at least 32px internal padding. (chosen by a person in v1.0)
- Set card border-radius to 24px, inner element radius to 16px, and button border-radius to 9999px. (chosen by a person in v1.0)
- Set card background to #FFFFFF with #111111 text, applying the brand accent color exclusively to the CTA button fill. (chosen by a person in v1.0)
- Set primary page backgrounds to #161616 and elevated dark surfaces to #212121, keeping surfaces completely flat without drop shadows.
- Style primary CTA buttons with #ffffff fill and #121212 text, and secondary CTA buttons with #2f2f2f fill and #ffffff text.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
