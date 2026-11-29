---
name: clickhouse-on-brand
description: "Use before creating anything ClickHouse shows to the outside world: copy, slides, pages, emails, graphics and code. Gives ClickHouse's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for ClickHouse

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-text); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-text font-heading text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-text`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` ClickHouse Yellow `#faff69`, `--color-accent` Volt Yellow `#eef400`, `--color-background` Obsidian Charcoal `#151515`, `--color-surface` Warm Graphite `#1f1f1c`, `--color-text` Pure White `#ffffff`, `--color-muted` Silver Mist `#c0c0c0`, `--color-border` Hairline Slate `#282828`. The same colors by name: `--color-click-house-yellow`, `--color-volt-yellow`, `--color-obsidian-charcoal`, `--color-warm-graphite`, `--color-pure-white`, `--color-silver-mist`, `--color-hairline-slate`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- ClickHouse is a dark brand, and the files set `color-scheme: dark`. It has no light mode: if you need one, ask a person instead of inventing it.
- Type: `--font-heading` basier, `--font-body` Inter, `--font-mono` Inconsolata. Load basier and Inter and Inconsolata yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 72, 96 px (`--space-4` to `--space-96`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-5`, `p-6`, `p-8`, `p-10`, `p-12`, `p-16`, `p-18`, `p-24`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 4px, `--radius-md` 8px, `--radius-lg` 16px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-standard` `cubic-bezier(0.4, 0, 0.2, 1)`, `--ease-fade` `ease`, `--ease-pulse` `cubic-bezier(0.4, 0, 0.6, 1)`, `--duration-fast` 150ms, `--duration-medium` 300ms, `--duration-slow` 500ms. Snappy, engineering-grade transitions anchored on 150ms standard ease-in-out micro-interactions, paired with restrained 500ms fade-up reveals. In Tailwind: `ease-standard` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-standard` and `--duration-fast`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: `brand/logo.svg`, made for dark backgrounds. Place the file as it is: never redraw, recolor, stretch or retype it.
- Mascot Col: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Calm** `brand/mascot/states/1-calm.png`: Default idle state in documentation headers, ready workspaces, and steady-state dashboards.
  - **Scanning** `brand/mascot/states/2-scanning.png`: A large SQL query, ingestion job, or agentic analytics workload is actively executing.
  - **Done** `brand/mascot/states/3-done.png`: A query returns results in milliseconds, a cloud cluster finishes provisioning, or a benchmark check passes.
  - **Alert** `brand/mascot/states/4-alert.png`: SQL syntax errors, failed cluster connections, ingestion drops, or 404 routes appear.
  - **Waiting** `brand/mascot/states/5-waiting.png`: A new ClickHouse Cloud service has no tables yet or the SQL editor sits empty awaiting input.
  - **Benchmark** `brand/mascot/states/6-benchmark.png`: Accompanying verifiable throughput metrics, compression ratios, or 100x faster OLAP comparisons.
  How many per view, the smallest size and where Col never appears: `brand/mascot-concept.md`.
- Pictures of ClickHouse, already in the brand; use them as they are:
  - ClickHouse Cloud flagship product capabilities: `brand/visuals/clickhouse-cloud-sheet.svg`
  - How ClickHouse processes real-time SQL queries: `brand/visuals/clickhouse-query-flow.svg`
  - ClickHouse positioning in the analytical database market: `brand/visuals/analytical-database-matrix.svg`
  - ClickHouse headquarters in Palo Alto, California: `brand/visuals/clickhouse-headquarters-map.svg`
  - ClickHouse milestones from 2009 to 2026: `brand/visuals/clickhouse-milestones-timeline.svg`
  - Who uses ClickHouse and key customers: `brand/visuals/clickhouse-users-infographic.svg`

## Words

Write like this: direct, technical, confident, pragmatic, developer-first.

- Avoid vague enterprise buzzwords or unsupported superlatives without architectural proof.
- Do not obscure pricing floors, trial terms, or open-source CLI commands behind sales-only friction.
- Avoid overly casual slang or playful tone that undermines mission-critical infrastructure credibility.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Open headlines with strong action verbs, emphasize scale and real-time capability, and keep phrasing assertive. (chosen by a person in v1.0)
- Include exactly 3 concise bullet points (max 7 words each) stating concrete, verifiable product facts. (chosen by a person in v1.0)
- Apply border-radius: 0px to the card container, inner elements, and CTA button. (chosen by a person in v1.0)
- Use #FFFFFF background and #111111 text for the card, applying #FAFF69 brand fill only to the CTA button. (chosen by a person in v1.0)
- Set all display and section headings in basier at weight 600, using 72px with a 1.0 line-height for hero h1 headlines and a 1.25 line-height for 20px h3 subheadings.
- Set body copy and UI controls in Inter (18px at 1.375 line-height for hero lead copy; 14px weight 500 for navigation and standard buttons), and set CLI or SQL snippets in Inconsolata.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
