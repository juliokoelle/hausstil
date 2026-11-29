---
name: code-on-brand
description: "Use before creating anything CODE University of Applied Sciences shows to the outside world: copy, slides, pages, emails, graphics and code. Gives CODE University of Applied Sciences's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for CODE University of Applied Sciences

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-text); font-family: var(--font-display);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-text font-display text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-text`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Volt Lime `#c9fe6e`, `--color-secondary` Carbon Black `#111111`, `--color-accent` Orchid Violet `#8170ef`, `--color-background` Pure White `#ffffff`, `--color-surface` Chalk Grey `#f4f4f4`, `--color-text` Graphite Ink `#444444`, `--color-muted` Muted Slate `#787878`, `--color-border` Hairline Grey `#c6c6c6`. The same colors by name: `--color-volt-lime`, `--color-orchid-violet`, `--color-pure-white`, `--color-chalk-grey`, `--color-carbon-black`, `--color-graphite-ink`, `--color-muted-slate`, `--color-hairline-grey`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- CODE University of Applied Sciences is a light brand, and the files set `color-scheme: light`. It has no dark mode: if you need one, ask a person instead of inventing it.
- Type: `--font-display` DM Sans Variable, `--font-mono` DM Mono. Load DM Sans Variable and DM Mono yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 20, 40, 64, 80, 100, 128 px (`--space-4` to `--space-128`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-5`, `p-10`, `p-16`, `p-20`, `p-25`, `p-32`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 2px, `--radius-md` 4px, `--radius-lg` 4px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-default` `ease-in-out`, `--ease-standard` `cubic-bezier(0.4, 0, 0.2, 1)`, `--ease-spring` `cubic-bezier(0.34, 1.56, 0.64, 1)`, `--duration-fast` 200ms, `--duration-normal` 300ms, `--duration-slow` 600ms. Layout and section transitions move with a deliberate 600ms ease-in-out cadence, paired with brisk 200-300ms standard easing for responsive control states. In Tailwind: `ease-default` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-default` and `--duration-fast`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: not in this repository. Ask a person for the file; never draw or retype it.
- Mascot Karo: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Idle** `brand/mascot/states/1-idle.png`: Default resting presence on portal welcome panels, quiet helper cards, or orientation signposts.
  - **Curious** `brand/mascot/states/2-curious.png`: A prospective student opens the degree explorer, expands a learning-concept prompt, or starts a new project brief.
  - **Pairing** `brand/mascot/states/3-pairing.png`: Students match into interdisciplinary project teams, book a professor-mentor slot, or RSVP for a Berlin campus tour.
  - **Working** `brand/mascot/states/4-working.png`: The system is validating an application step, saving a dynamic semester plan, or syncing project data.
  - **Shipped** `brand/mascot/states/5-shipped.png`: A real milestone lands—submitted Bachelor's or Master's application, completed assessment challenge, or confirmed event seat.
  - **Blocked** `brand/mascot/states/6-blocked.png`: Form validation catches a missing credential, a filter returns zero modules, or a visitor hits a 404 route.
  How many per view, the smallest size and where Karo never appears: `brand/mascot-concept.md`.
- Pictures of CODE University of Applied Sciences, already in the brand; use them as they are:
  - Software Engineering B.Sc. program overview: `brand/visuals/software-engineering-bsc-sheet.svg`
  - How CODE project-based learning works: `brand/visuals/code-learning-model-flow.svg`
  - CODE University Berlin campus and German network: `brand/visuals/code-berlin-germany-map.svg`
  - Who uses CODE University and for what: `brand/visuals/code-community-network-infographic.svg`

## Words

Write like this: ambitious, curious, pragmatic, collaborative, forward-looking.

- Do not use stiff, bureaucratic, or traditional lecture-hall academic phrasing.
- Do not rely on vague startup buzzwords without tying them to concrete learning methods or student projects.
- Do not bury degree paths or actions in dense walls of copy; maintain tight editorial headlines and scannable blocks.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Lead with active action verbs, direct second-person address, and confident outcomes. (chosen by a person in v1.0)
- Include exactly 3 concise factual bullet points (<= 8 words each) with <= 20px internal padding. (chosen by a person in v1.0)
- Apply border-radius: 0px to the card container and 2px to the CTA button. (chosen by a person in v1.0)
- Set card background to #FFFFFF, text to #111111, 1px #E5E5E5 border, and apply brand color only to the CTA button. (chosen by a person in v1.0)
- Build light layouts on #ffffff backgrounds with #f4f4f4 de-elevated surfaces, and reserve #111111 for high-contrast dark sections.
- Use #c9fe6e strictly as a high-salience interactive accent for primary CTA fills, active toggles, and accent borders—never for body copy.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
