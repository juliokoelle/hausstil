---
name: qontext-on-brand
description: "Use before creating anything Qontext shows to the outside world: copy, slides, pages, emails, graphics and code. Gives Qontext's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for Qontext

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-text); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-text font-heading text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-text`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Obsidian Slate `#1f232b`, `--color-secondary` Steel Gray `#717680`, `--color-accent` Cobalt Signal `#412bcf`, `--color-background` Alabaster Canvas `#fafafa`, `--color-surface` Pure Paper `#ffffff`, `--color-text` Ink Black `#000000`, `--color-muted` Mist Silver `#a4a7ae`. The same colors by name: `--color-obsidian-slate`, `--color-alabaster-canvas`, `--color-pure-paper`, `--color-steel-gray`, `--color-mist-silver`, `--color-ink-black`, `--color-cobalt-signal`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- Qontext is a light brand, and the files set `color-scheme: light`. It has no dark mode: if you need one, ask a person instead of inventing it.
- Type: `--font-heading` Inter, `--font-body` Inter. Load Inter yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 24, 32, 48, 64, 96 px (`--space-4` to `--space-96`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-6`, `p-8`, `p-12`, `p-16`, `p-24`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 5px, `--radius-md` 8px, `--radius-lg` 32px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-default` `ease-out`, `--duration-fast` 140ms. Interactions settle crisply and immediately with a 140ms ease-out deceleration that feels engineered, quiet, and distraction-free. In Tailwind: `ease-default` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-default` and `--duration-fast`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: `brand/logo.svg`, made for light backgrounds. Place the file as it is: never redraw, recolor, stretch or retype it.
- Mascot Tex: `brand/mascot/candidates/r3-1.png`.
  Show the state that fits the moment:
  - **Calm** `brand/mascot/states/1-calm.png`: Default resting state when the context repository is synced and agents are reading cleanly.
  - **Routing** `brand/mascot/states/2-routing.png`: Active sub-second context retrieval or parallel agent read/write coordination is underway.
  - **Checking** `brand/mascot/states/3-checking.png`: Pre-merge governance pauses an agent edit to a protected policy file awaiting human review.
  - **Verified** `brand/mascot/states/4-verified.png`: A governed context change merges cleanly or a repository audit completes with zero errors.
  - **Blocked** `brand/mascot/states/5-blocked.png`: Concurrency control rejects a stale write, a merge conflict triggers, or a permission check denies access.
  - **Idle** `brand/mascot/states/6-idle.png`: A new workspace has no connected Markdown folders yet or agent traffic is dormant.
  How many per view, the smallest size and where Tex never appears: `brand/mascot-concept.md`.
- Pictures of Qontext, already in the brand; use them as they are:
  - Qontext 1.0 core platform capabilities: `brand/visuals/qontext-product-sheet.svg`
  - How Qontext 1.0 maintains shared context: `brand/visuals/qontext-agent-workflow.svg`
  - Qontext positioning in AI context infrastructure: `brand/visuals/context-layer-positioning-matrix.svg`
  - Qontext European headquarters and compliance region: `brand/visuals/qontext-european-footprint.svg`
  - Teams and customers using Qontext: `brand/visuals/qontext-customer-use-cases.svg`

## Words

Write like this: technical, direct, architectural, understated, pragmatic.

- Do not use hyperbolic AI marketing clichés such as 'revolutionary,' 'magic,' 'supercharge,' or exclamation-heavy copy.
- Do not describe Qontext as another verticalized AI silo; explicitly distinguish it as an independent, shared context layer.
- Do not rely on vague abstractions when a concrete file path, workflow, or operational consequence explains the point faster.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Use `Inter` exclusively across every heading, paragraph, navigation item, and UI label; never introduce display serifs or secondary sans-serif families.
- Keep layouts predominantly light and monochrome by using `#fafafa` for the page canvas and `#ffffff` for hero and card surfaces, reserving `#1f232b` for primary CTA buttons.
- Place the `#000000` geometric Qontext icon and wordmark top-left on `#ffffff` or `#fafafa` light headers with ample clear space and no surrounding container.
- Write in calm, engineering-grade English backed by concrete operational specifics (Markdown files, folder governance, `<1s` retrieval, GDPR/ISO 27001) and zero AI buzzwords.
- Keep marketing headlines restrained at `24px` (`line-height: 32px`, `letter-spacing: -0.48px`), differentiating `h1` (`font-weight: 500`) from `h2` (`font-weight: 400`), and set `h3` to `16px` (`line-height: 24px`, `letter-spacing: -0.32px`).
- Pair `#000000` or `#1f232b` primary headlines directly with `#a4a7ae` secondary sub-headlines (as in the two-line hero statement) and `#717680` for body and navigation text.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
