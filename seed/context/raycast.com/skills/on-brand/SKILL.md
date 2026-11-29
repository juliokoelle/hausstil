---
name: raycast-on-brand
description: "Use before creating anything Raycast shows to the outside world: copy, slides, pages, emails, graphics and code. Gives Raycast's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for Raycast

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-text); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-text font-heading text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-text`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Raycast Red `#ff6363`, `--color-accent` Keycap Silver `#e6e6e6`, `--color-background` Obsidian Base `#07080a`, `--color-surface` Carbon Frame `#1b1c1e`, `--color-text` Pure White `#ffffff`, `--color-muted` Slate Silver `#9c9c9d`, `--color-border` Graphite Ink `#2f3031`. The same colors by name: `--color-raycast-red`, `--color-obsidian-base`, `--color-carbon-frame`, `--color-keycap-silver`, `--color-pure-white`, `--color-slate-silver`, `--color-graphite-ink`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- Raycast is a dark brand, and the files set `color-scheme: dark`. It has no light mode: if you need one, ask a person instead of inventing it.
- Type: `--font-heading` Inter, `--font-body` Inter, `--font-mono` GeistMono. Load Inter and GeistMono (or Geist Mono) yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 80, 96, 112, 168, 224 px (`--space-4` to `--space-224`) on a 8px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-5`, `p-6`, `p-8`, `p-10`, `p-12`, `p-14`, `p-16`, `p-20`, `p-24`, `p-28`, `p-42`, `p-56`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 6px, `--radius-md` 12px, `--radius-lg` 16px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-snappy-out` `cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-standard` `ease`, `--ease-smooth` `ease-in-out`, `--duration-fast` 200ms, `--duration-base` 300ms, `--duration-slow` 400ms. Interactions feel instantaneous and mechanical like a keystroke, using steep ease-out deceleration (cubic-bezier(0.23, 1, 0.32, 1)) within 200–400ms so motion never slows the workflow. In Tailwind: `ease-snappy-out` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-snappy-out` and `--duration-fast`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: `brand/logo.svg`, made for dark backgrounds. Place the file as it is: never redraw, recolor, stretch or retype it.
- Mascot Kip: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Primed** `brand/mascot/states/1-primed.png`: Default idle presence when Raycast is ready for a shortcut or awaiting a prompt.
  - **Executing** `brand/mascot/states/2-executing.png`: A command, script, or AI extension action is actively running in real time.
  - **Done** `brand/mascot/states/3-done.png`: A multi-step workflow, onboarding milestone, or installation completes cleanly.
  - **Thinking** `brand/mascot/states/4-thinking.png`: Quick AI or an AI Agent is reasoning across extensions and local project files.
  - **Blocked** `brand/mascot/states/5-blocked.png`: A script fails, an API connection drops, or a required permission stops execution.
  - **Idle** `brand/mascot/states/6-idle.png`: An empty state or sandbox view remains untouched for an extended pause.
  How many per view, the smallest size and where Kip never appears: `brand/mascot-concept.md`.
- Pictures of Raycast, already in the brand; use them as they are:
  - Raycast Core Features Product Sheet: `brand/visuals/raycast-product-sheet.svg`
  - How Raycast Keyboard Workflows Run: `brand/visuals/raycast-workflow-flow.svg`
  - Desktop Launcher Competitive Positioning Matrix: `brand/visuals/desktop-launcher-matrix.svg`
  - Raycast London Headquarters Location Map: `brand/visuals/raycast-headquarters-map.svg`
  - Who Uses Raycast and How: `brand/visuals/raycast-users-infographic.svg`

## Words

Write like this: concise, craft-obsessed, direct, developer-native, approachable.

- Avoid enterprise buzzwords, inflated marketing hype, or vague abstract claims.
- Do not write long multi-clause hero statements; keep display headlines to 3–6 words and subheads under two lines.
- Avoid talking down to users or hiding technical details when developers want to know how things work under the hood.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Start the headline and CTA with imperative action verbs, include high-energy modifiers like powerful or fast, and keep headlines at 6 words or fewer. (chosen by a person in v1.0)
- Render 0 bullet points, limit subcopy to 14 words or fewer, and apply at least 32px of internal card padding. (chosen by a person in v1.0)
- Set card border-radius to 4px, CTA button border-radius to 2px, and apply a 1px solid outer border. (chosen by a person in v1.0)
- Use #18181B card fill, #FFFFFF headline text, #D4D4D8 subcopy text, #FF6363 bullet markers, and a #FF6363 CTA button with #FFFFFF text. (chosen by a person in v1.0)
- Style primary CTA buttons with an inverted #e6e6e6 background, #2f3031 text, 8px border radius, and 8px 12px padding so they achieve maximum contrast on #07080a.
- Use #07080a as the default page canvas and reserve #ff6363 for the logo mark, atmospheric hero lighting, active focus borders, and highlighted links rather than large flat fills.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
