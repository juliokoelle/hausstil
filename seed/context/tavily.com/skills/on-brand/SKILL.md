---
name: tavily-on-brand
description: "Use before creating anything Tavily shows to the outside world: copy, slides, pages, emails, graphics and code. Gives Tavily's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for Tavily

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-text); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-text font-heading text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-text`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Obsidian Ink `#1f1e1e`, `--color-secondary` Sage Mist `#81b09a`, `--color-accent` Pine Teal `#5f8072`, `--color-background` Warm Ivory `#fffcf6`, `--color-surface` Soft Stone `#f7f7f5`, `--color-text` Warm Charcoal `#3c3a39`, `--color-border` Parchment Tint `#eaeae2`. The same colors by name: `--color-warm-ivory`, `--color-soft-stone`, `--color-warm-charcoal`, `--color-obsidian-ink`, `--color-pine-teal`, `--color-sage-mist`, `--color-parchment-tint`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- Tavily is a light brand, and the files set `color-scheme: light`. It has no dark mode: if you need one, ask a person instead of inventing it.
- Type: `--font-heading` Suisse Intl, `--font-body` Suisse Intl, `--font-mono` Suisse Intl Mono. Load Suisse Intl and Suisse Intl Mono yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-display`, `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 24, 32, 48, 64 px (`--space-4` to `--space-64`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-6`, `p-8`, `p-12`, `p-16`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 4px, `--radius-md` 10px, `--radius-lg` 20px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-default` `ease`, `--ease-standard` `cubic-bezier(0.4, 0, 0.2, 1)`, `--ease-decelerate` `cubic-bezier(0.22, 1, 0.36, 1)`, `--duration-fast` 150ms, `--duration-base` 200ms, `--duration-medium` 400ms, `--duration-slow` 600ms. Interactions snap cleanly at 150–200ms with subtle ease transitions for controls, reserving 400–600ms deceleration curves for larger content and panel reveals. In Tailwind: `ease-default` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-default` and `--duration-fast`.
- Gradients: `--gradient-primary-charcoal-button`: Primary CTA pill buttons such as Start for free and Log in (--button-primary-bg). `--gradient-teal-action-button`: Accent CTA pill buttons such as Contact in the header (--button-teal-bg). `--gradient-secondary-ivory-button`: Secondary tactile pill buttons such as Copy setup prompt (--button-secondary-bg). In Tailwind: `bg-(image:--gradient-primary-charcoal-button)`.
- Material: liquid glass; how it is built is in `brand/guideline.md`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: not in this repository; the website shows it at `https://www.tavily.com/logos/tavily-full.svg`. Never redraw or retype it.
- Mascot Tavi: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Idle** `brand/mascot/states/1-idle.png`: Default resting state on empty playground panels, onboarding cards, and static documentation.
  - **Scanning** `brand/mascot/states/2-scanning.png`: An active search, extract, crawl, or research request is retrieving live web sources.
  - **Verified** `brand/mascot/states/3-verified.png`: A query returns grounded chunks, passes content validation, or finishes a benchmark evaluation.
  - **Alert** `brand/mascot/states/4-alert.png`: Security middleware blocks prompt injection, strips PII leakage, or rejects a malicious source.
  - **Waiting** `brand/mascot/states/5-waiting.png`: Queued crawl jobs, rate-limit windows, or scheduled indexing tasks are pausing for the next interval.
  - **Empty** `brand/mascot/states/6-empty.png`: A search returns zero matching sources or a new workspace has not yet fired an API call.
  How many per view, the smallest size and where Tavi never appears: `brand/mascot-concept.md`.
- Pictures of Tavily, already in the brand; use them as they are:
  - Tavily Search Core Capabilities: `brand/visuals/tavily-search-product-sheet.svg`
  - How Tavily Retrieves Agent-Ready Web Data: `brand/visuals/tavily-retrieval-flow.svg`
  - Tavily Competitive Landscape in Agentic Web Access: `brand/visuals/tavily-competitive-matrix.svg`
  - Tavily Global Office Locations: `brand/visuals/tavily-office-map.svg`
  - Tavily Company Milestones from 2023 to 2025: `brand/visuals/tavily-milestone-timeline.svg`
  - Who Uses Tavily and Named Customers: `brand/visuals/tavily-user-network.svg`

## Words

Write like this: direct, technical, grounded, evidence-driven, calm.

- Do not use breathless AI hype, sci-fi metaphors, or vague superlatives like revolutionary or magical.
- Do not obscure technical details such as rate limits, credit costs, or security validation layers behind generic marketing copy.
- Do not anthropomorphize AI agents; describe them as software systems requiring accurate, structured web data.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Write neutral, declarative copy with 0 exclamation marks, 0 superlatives, and sentences under 16 words. (chosen by a person in v1.0)
- Include 0 bullet points, keep subtext to 1 sentence of at most 12 words, and maintain at least 24px internal card padding. (chosen by a person in v1.0)
- Set card border-radius to 20px–24px, button border-radius to 9999px, and avoid sharp 90-degree corners. (chosen by a person in v1.0)
- Use a #FFFFFF or #F8FAFC card surface, #0F172A text, a 1px #E2E8F0 border, and apply the brand color only to the CTA button. (chosen by a person in v1.0)
- Use #fffcf6 as the primary page background and #3c3a39 as the default text ink; avoid pure #ffffff canvases and pure #000000 body copy.
- Give primary and secondary pill buttons subtle vertical gradients with a 1px top inset highlight (inset 0 1px 0 rgba(255, 255, 255, 0.18) on dark buttons; inset 0 1px 0 #ffffff on ivory buttons) and soft warm shadows built from rgba(11, 9, 7, ...).

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
