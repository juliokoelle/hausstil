---
name: techeurope-on-brand
description: "Use before creating anything {Tech: Europe} shows to the outside world: copy, slides, pages, emails, graphics and code. Gives {Tech: Europe}'s tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for {Tech: Europe}

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-text); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-text font-mono text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-text`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-accent` Terminal Green `#22c55e`, `--color-background` Void Canvas `#09090b`, `--color-surface` Terminal Surface `#111114`, `--color-text` Terminal White `#ffffff`, `--color-muted` Muted Ash `#b6b6b7`, `--color-border` Shadow Slate `#27272a`. The same colors by name: `--color-void-canvas`, `--color-terminal-surface`, `--color-terminal-white`, `--color-muted-ash`, `--color-shadow-slate`, `--color-terminal-green`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- {Tech: Europe} is a dark brand, and the files set `color-scheme: dark`. It has no light mode: if you need one, ask a person instead of inventing it.
- Type: `--font-mono` Kode Mono, `--font-body` Inter. Load Kode Mono and Inter yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-h1`, `--text-h2`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 20, 24, 32, 48 px (`--space-4` to `--space-48`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-5`, `p-6`, `p-8`, `p-12`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 0px, `--radius-md` 10px, `--radius-lg` 10px (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`).
- Motion: `--ease-default` `ease`, `--duration-default` 300ms. Interactions are crisp and understated, relying on a single 300ms ease curve without decorative or bouncy motion. In Tailwind: `ease-default` for a curve, `duration-(--duration-default)` for a duration; a bare `transition` already uses `--ease-default` and `--duration-default`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: not in this repository. Ask a person for the file; never draw or retype it.
- Mascot Tove: `brand/mascot/candidates/r1-3.png`.
  Show the state that fits the moment:
  - **Idle**: Default resting presence on footer blocks, documentation endcaps, and standby event screens.
  - **Building** `brand/mascot/states/2-building.png`: Active loading states, live hackathon countdowns, or long-running application submissions.
  - **Shipped** `brand/mascot/states/3-shipped.png`: Confirmed event registrations, submitted Sandbox residency applications, or successful newsletter signups.
  - **Scanning** `brand/mascot/states/4-scanning.png`: Filtering the curated jobs board, searching European hubs, or returning zero search matches.
  - **Blocked** `brand/mascot/states/5-blocked.png`: 404 error routes, failed form validation, or closed hackathon capacities.
  - **Offline** `brand/mascot/states/6-offline.png`: Archived event pages, post-lock-in wrap-ups, or scheduled maintenance notices.
  How many per view, the smallest size and where Tove never appears: `brand/mascot-concept.md`.
- Pictures of {Tech: Europe}, already in the brand; use them as they are:
  - {Tech: Europe} ecosystem core offerings: `brand/visuals/tech-europe-ecosystem-sheet.svg`
  - How {Tech: Europe} partner programs work: `brand/visuals/tech-europe-partnerships-flow.svg`
  - {Tech: Europe} hubs across Europe: `brand/visuals/tech-europe-european-hubs-map.svg`
  - {Tech: Europe} milestones, 2024 to 2026: `brand/visuals/tech-europe-milestones-timeline.svg`
  - Who uses {Tech: Europe} and why: `brand/visuals/tech-europe-community-network.svg`

## Words

Write like this: direct, builder-centric, ambitious, unpretentious, pan-european.

- Avoid corporate buzzwords, investor clichés, or inflated marketing superlatives.
- Do not write long-winded preambles when a single declarative sentence or bullet point works.
- Avoid generic global framing; anchor everything in European tech ecosystems and hubs.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Reserve #22c55e (Terminal Green) sparingly and exclusively for primary call-to-action elements (paired with #09090b text on solid #22c55e fills, or #22c55e text/borders on #09090b), while keeping all other UI elements monochrome. (corrected by a person in v1.0)
- Lead with strong action verbs and ambitious pan-European framing while citing real programs. (chosen by a person in v1.0)
- Display exactly 3 concise bullet points naming real offerings alongside the headline, subheadline, and CTA with compact 16px-20px spacing. (chosen by a person in v1.0)
- Set card and CTA button border-radius to 0px-2px with sharp 1px solid edges. (chosen by a person in v1.0)
- Use a neutral card background (#FFFFFF or #F7F7F8) with dark text (#111111), and apply the brand accent color only to the CTA button fill. (chosen by a person in v1.0)
- Use #09090b as the primary page background and #ffffff for primary copy, headings, underlined links, and ASCII borders.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
