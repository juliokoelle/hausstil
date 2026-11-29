---
name: aikido-on-brand
description: "Use before creating anything Aikido Security shows to the outside world: copy, slides, pages, emails, graphics and code. Gives Aikido Security's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for Aikido Security

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-text); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-text font-display text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-text`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Aiki Violet `#6551f3`, `--color-background` Pure White `#ffffff`, `--color-surface` Carbon Mist `#f5f5f6`, `--color-text` Midnight Indigo `#141031`, `--color-muted` Slate Gray `#757575`, `--color-border` Carbon Line `#e5e5e9`, `--color-success` Signal Green `#00c07d`. The same colors by name: `--color-aiki-violet`, `--color-midnight-indigo`, `--color-carbon-black`, `--color-pure-white`, `--color-carbon-mist`, `--color-slate-gray`, `--color-carbon-line`, `--color-signal-green`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- Aikido Security is a light brand, and the files set `color-scheme: light`. It has no dark mode: if you need one, ask a person instead of inventing it.
- Type: `--font-display` Newgrotesk, `--font-body` Newgrotesk, `--font-mono` Geist Mono. Load Newgrotesk and Geist Mono yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 20, 32, 40, 64, 80, 112 px (`--space-4` to `--space-112`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-5`, `p-8`, `p-10`, `p-16`, `p-20`, `p-28`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 8px, `--radius-md` 15px, `--radius-lg` 30px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-default` `ease`, `--ease-snappy-out` `cubic-bezier(0.165, 0.84, 0.44, 1)`, `--ease-smooth-out` `cubic-bezier(0.215, 0.61, 0.355, 1)`, `--duration-fast` 200ms, `--duration-standard` 300ms, `--duration-medium` 400ms, `--duration-slow` 700ms. Interactions move swiftly with a 300ms ease-out deceleration, prioritizing immediate developer responsiveness over decorative animation. In Tailwind: `ease-default` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-default` and `--duration-fast`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: `brand/logo.svg`, made for any background. Place the file as it is: never redraw, recolor, stretch or retype it.
- Mascot Tori: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Grounded** `brand/mascot/states/1-grounded.png`: Continuous monitoring is healthy and running silently in the background with no active developer action required.
  - **Scanning** `brand/mascot/states/2-scanning.png`: A 30-second deterministic scan, whitebox AI pentest, or autonomous reasoning audit is actively inspecting code or cloud infrastructure.
  - **Focused** `brand/mascot/states/3-focused.png`: Reachability analysis strips away false positives and locks onto a confirmed, exploitable vulnerability.
  - **Deflecting** `brand/mascot/states/4-deflecting.png`: AutoFix is generating a repository-aware pull request or runtime protection is actively neutralizing a live attack.
  - **Cleared** `brand/mascot/states/5-cleared.png`: An AutoFix PR merges, a critical issue is verified fixed, or a scan finishes with zero reachable threats.
  - **Dormant** `brand/mascot/states/6-dormant.png`: A workspace is paused, repositories are disconnected, or an on-premises Aikido Machine awaits initial configuration.
  How many per view, the smallest size and where Tori never appears: `brand/mascot-concept.md`.
- Pictures of Aikido Security, already in the brand; use them as they are:
  - Aikido Security Platform core capabilities: `brand/visuals/aikido-platform-sheet.svg`
  - How Aikido Security Platform fixes vulnerabilities: `brand/visuals/aikido-autofix-workflow.svg`
  - Aikido Security competitive positioning matrix: `brand/visuals/appsec-competitive-matrix.svg`
  - Aikido Security headquarters and regional markets: `brand/visuals/aikido-geographic-presence.svg`
  - Teams using Aikido Security Platform: `brand/visuals/aikido-user-network.svg`

## Words

Write like this: direct, developer-first, pragmatic, technical, no-nonsense.

- Do not use fear, uncertainty, and doubt (FUD) or melodramatic cyber-warfare rhetoric.
- Do not pad sentences with hollow enterprise buzzwords like 'holistic next-gen synergy' or 'transformative paradigm'.
- Do not obscure pricing, benchmark methodology, or trade-offs behind vague superlatives.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Lead headlines with assertive phrasing and emphasize autonomy and production impact without adding unverified claims. (chosen by a person in v1.0)
- Render zero bullet points, restrict copy to one headline and one subheading, and enforce at least 32px internal card padding. (chosen by a person in v1.0)
- Set the card container border-radius to 24px and the CTA button border-radius to 9999px. (chosen by a person in v1.0)
- Use #FFFFFF for the card background, #E5E7EB for a 1px border, #111827 for text, and apply the brand color only to the CTA button fill. (chosen by a person in v1.0)
- Set all display headlines, section headings, navigation, buttons, and body copy in Newgrotesk (fallback Arial, sans-serif), using weight 500 for headings and CTAs and weight 400 for body and nav links.
- Reserve Aiki Violet (#6551f3) exclusively for primary conversion CTAs, the global brand mark, and focused interactive highlights; never use it as a full-section background fill.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
