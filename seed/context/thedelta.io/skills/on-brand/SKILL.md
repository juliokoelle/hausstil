---
name: thedelta-on-brand
description: "Use before creating anything The Delta shows to the outside world: copy, slides, pages, emails, graphics and code. Gives The Delta's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for The Delta

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-primary); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-primary font-heading text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-primary`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Midnight Navy `#1a182f`, `--color-secondary` Deep Indigo `#211e38`, `--color-accent` Electric Magenta `#e600cf`, `--color-accent-2` Plum Magenta `#a5008d`, `--color-background` Cool Alabaster `#f7f7fa`, `--color-surface` Pure White `#ffffff`, `--color-muted` Slate Lavender `#6d6891`. The same colors by name: `--color-midnight-navy`, `--color-deep-indigo`, `--color-electric-magenta`, `--color-plum-magenta`, `--color-cool-alabaster`, `--color-pure-white`, `--color-slate-lavender`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- The Delta is a light brand, and the files set `color-scheme: light`. It has no dark mode: if you need one, ask a person instead of inventing it.
- Type: `--font-display` DM Sans, `--font-heading` DM Sans, `--font-body` DM Sans, `--font-mono` JetBrains Mono. Load DM Sans and JetBrains Mono yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-display`, `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 20, 24, 32, 48, 64, 96 px (`--space-4` to `--space-96`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-5`, `p-6`, `p-8`, `p-12`, `p-16`, `p-24`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 4px, `--radius-md` 20px, `--radius-lg` 20px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-standard` `cubic-bezier(0.4, 0, 0.2, 1)`, `--ease-decelerate` `cubic-bezier(0, 0, 0.2, 1)`, `--duration-fast` 150ms, `--duration-base` 200ms, `--duration-moderate` 300ms, `--duration-slow` 500ms. Keep button and navigation interactions crisp at 150ms–200ms with standard ease-in-out, reserving 300ms–500ms decelerated motion for section and stage reveals. In Tailwind: `ease-standard` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-standard` and `--duration-fast`.
- Material: liquid glass; how it is built is in `brand/guideline.md`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: not in this repository; the website shows it at `https://thedelta.io/_next/image?url=%2Flogo.png&w=128&q=75&dpl=dpl_AT7VdCyHzqR7PVBWn98cj1DJ1Lou`. Never redraw or retype it.
- Mascot Tilo: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Steady** `brand/mascot/states/1-steady.png`: Default resting state on quiet member dashboards, idle check-in kiosks, and neutral empty states.
  - **Locked** `brand/mascot/states/2-locked.png`: Active processing moments such as Venture Studio application checks, talent-matching lookups, or room availability searches.
  - **Alert** `brand/mascot/states/3-alert.png`: Urgent operational prompts such as an expiring office-room reservation, failed check-in, or required form field.
  - **Done** `brand/mascot/states/4-done.png`: Concrete founder milestones clear—a day pass is confirmed, an intro is accepted, or a studio application lands.
  - **Directing** `brand/mascot/states/5-directing.png`: Guided onboarding flows, campus floor selectors, or physical wayfinding kiosks steering guests toward a space.
  - **Offline** `brand/mascot/states/6-offline.png`: Scheduled maintenance screens, after-hours campus quiet mode, or archived workspace views.
  How many per view, the smallest size and where Tilo never appears: `brand/mascot-concept.md`.
- Pictures of The Delta, already in the brand; use them as they are:
  - The Delta Campus core offerings: `brand/visuals/delta-campus-sheet.svg`
  - How The Delta Studio builds startups: `brand/visuals/delta-studio-flow.svg`
  - The Delta versus accelerators and job boards: `brand/visuals/founder-ecosystem-matrix.svg`
  - The Delta headquarters in Berlin-Neukölln: `brand/visuals/delta-europe-map.svg`
  - Who uses The Delta ecosystem: `brand/visuals/delta-ecosystem-users.svg`

## Words

Write like this: direct, ambitious, pragmatic, operator-led, grounded.

- Avoid coworking clichés and perk-driven fluff like office theatre, gimmicks, or generic community buzzwords.
- Avoid AI-polished filler, vague superlatives, or empty motivational slogans without proof.
- Avoid stiff corporate or bureaucratic language; never sound like a traditional commercial landlord.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Use active verbs and confident, direct statements focused on building and joining; avoid hedging words. (chosen by a person in v1.0)
- Include 0 bullet points, keep subcopy at 12 words or fewer, and maintain at least 32px internal card padding. (chosen by a person in v1.0)
- Set card border-radius to 24px and button border-radius to 9999px. (chosen by a person in v1.0)
- Use #FFFFFF or #F7F7F7 for the card background, #111111 for text, and apply the primary brand color only to the CTA button fill. (chosen by a person in v1.0)
- Keep Electric Magenta (#e600cf) strictly below 2% of viewport area, using it only for primary CTA pills, dark-surface eyebrows, active accents, and focus rings.
- Use 9999px pill radius on all CTA buttons, nav items, and the floating header bar; use 20px radius on cards and interactive stage panels, and 4px only on small micro-elements.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
