---
name: deepmind-on-brand
description: "Use before creating anything Google DeepMind shows to the outside world: copy, slides, pages, emails, graphics and code. Gives Google DeepMind's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for Google DeepMind

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-primary); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-primary font-heading text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-primary`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Obsidian Ink `#121317`, `--color-secondary` Frontier Cyan `#2daeb8`, `--color-accent` Gemini Blue `#3186ff`, `--color-background` Pure White `#ffffff`, `--color-surface` Tonal Mist `#f8f9fc`, `--color-muted` Graphite Slate `#45474d`, `--color-border` Cool Hairline `#e6eaf0`. The same colors by name: `--color-obsidian-ink`, `--color-gemini-blue`, `--color-frontier-cyan`, `--color-pure-white`, `--color-tonal-mist`, `--color-graphite-slate`, `--color-cool-hairline`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- Google DeepMind is a light brand, and the files set `color-scheme: light`. It has no dark mode: if you need one, ask a person instead of inventing it.
- Type: `--font-display` Google Sans Flex, `--font-heading` Google Sans Flex, `--font-body` Google Sans Flex. Load Google Sans Flex yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-display`, `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 24, 28, 40, 64, 80, 120, 180 px (`--space-4` to `--space-180`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-6`, `p-7`, `p-10`, `p-16`, `p-20`, `p-30`, `p-45`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 4px, `--radius-md` 16px, `--radius-lg` 24px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-standard` `ease`, `--ease-linear` `linear`, `--duration-fast` 150ms, `--duration-base` 200ms, `--duration-slow` 300ms. Motion is crisp, restrained, and utilitarian, relying on 150–200ms ease transitions for UI states while keeping ambient hero motion smooth and unhurried. In Tailwind: `ease-standard` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-standard` and `--duration-fast`.
- Gradients: `--gradient-gemini-models-spectrum`: Primary Gemini model showcases, hero atmospheric washes, and frontier AI highlights (--gemini-models-gradient). `--gradient-ai-blue-cyan`: Core AI brand accent gradient bridging Gemini Blue and Frontier Cyan (--ai-gradient-1). `--gradient-ai-warm-spectrum`: Secondary warm editorial and creative model accent gradient (--ai-gradient-4). In Tailwind: `bg-(image:--gradient-gemini-models-spectrum)`.
- Material: liquid glass; how it is built is in `brand/guideline.md`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: `brand/logo.svg`, made for any background. Place the file as it is: never redraw, recolor, stretch or retype it.
- Mascot Vela: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Calm** `brand/mascot/states/1-calm.png`: Default idle state across open-research portals, documentation headers, and awaiting developer workspaces.
  - **Observing** `brand/mascot/states/2-observing.png`: Triggered while a user enters a query, inspects a scientific benchmark, or hovers over an interactive research diagram.
  - **Computing** `brand/mascot/states/3-computing.png`: Displayed during model evaluation, code execution, or multi-step reasoning waits.
  - **Clarifying** `brand/mascot/states/4-clarifying.png`: Used inside guided onboarding notes, methodological tooltips, or when flagging an ambiguous developer input.
  - **Verified** `brand/mascot/states/5-verified.png`: Brief confirmation after an evaluation passes, a dataset finishes downloading, or an open-model checkpoint loads cleanly.
  - **Paused** `brand/mascot/states/6-paused.png`: Shown when a sandbox hits a safety boundary, offline mode, or an archived research release.
  How many per view, the smallest size and where Vela never appears: `brand/mascot-concept.md`.
- Pictures of Google DeepMind, already in the brand; use them as they are:
  - Gemini 4 frontier model family overview: `brand/visuals/gemini-4-product-sheet.svg`
  - How AlphaEarth Foundations maps the planet: `brand/visuals/alphaearth-foundations-workflow.svg`
  - Google DeepMind in the AI competitive landscape: `brand/visuals/ai-research-competitive-matrix.svg`
  - Google DeepMind headquarters and global research centres: `brand/visuals/global-research-presence-map.svg`
  - Google DeepMind key milestones since 2010: `brand/visuals/google-deepmind-milestones-timeline.svg`
  - Who uses Google DeepMind models and how: `brand/visuals/google-deepmind-users-network.svg`

## Words

Write like this: ambitious, scientific, measured, human-centered, clear.

- Do not use hyperbolic marketing buzzwords, exclamation marks, or breathless sci-fi exaggeration.
- Do not anthropomorphize AI systems without immediately grounding them in technical reality.
- Do not treat AI safety and responsibility as fine print; integrate them directly into launch and mission copy.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Lead with strong action verbs and emphasize large-scale outcomes; omit hedging qualifiers while keeping headline at 7 words or fewer. (chosen by a person in v1.0)
- Render 0 bullet points, 1 headline (max 7 words), 1 subheadline (max 12 words), and apply at least 32px internal card padding. (chosen by a person in v1.0)
- Set card border-radius to 24px and CTA button border-radius to 9999px. (chosen by a person in v1.0)
- Set the full card background to brand color #1A73E8 with #FFFFFF headline and body text, and style the CTA button with #FFFFFF fill and #1A73E8 text. (chosen by a person in v1.0)
- Use #ffffff for primary light page canvases, #f8f9fc (--theme-tonal-tonal) for secondary tonal surfaces, #121317 for primary headings and ink, and #45474d for supporting body text.
- Style primary CTAs as #121317 pills with #ffffff text, secondary outlined pills with transparent or #ffffff fill and a 1px rgba(33, 34, 38, 0.12) ring, and utility pills over hero art with translucent rgba(255, 255, 255, 0.18) frosted glass.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
