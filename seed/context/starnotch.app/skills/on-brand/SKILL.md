---
name: starnotch-on-brand
description: "Use before creating anything Starnotch shows to the outside world: copy, slides, pages, emails, graphics and code. Gives Starnotch's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for Starnotch

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-text); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-text font-heading text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-text`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Nova Blue `#3050ff`, `--color-secondary` Nova Violet `#aa59ff`, `--color-accent` Turn Magenta `#e246c4`, `--color-background` Night Canvas `#030309`, `--color-surface` Night Surface `#0c0c14`, `--color-text` Starlight Ink `#dcdce1`, `--color-muted` Nebula Gray `#9d9dab`, `--color-success` Mint Done `#27e7b3`. The same colors by name: `--color-nova-blue`, `--color-nova-violet`, `--color-turn-magenta`, `--color-night-canvas`, `--color-night-surface`, `--color-starlight-ink`, `--color-nebula-gray`, `--color-mint-done`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- Starnotch is a dark brand, and the files set `color-scheme: dark`. It has no light mode: if you need one, ask a person instead of inventing it.
- Type: `--font-heading` SF Pro Display, `--font-body` SF Pro Text, `--font-mono` SF Mono. Sizes: `--text-display`, `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 24, 32, 44, 52, 64 px (`--space-4` to `--space-64`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-6`, `p-8`, `p-11`, `p-13`, `p-16`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 7px, `--radius-md` 14px, `--radius-lg` 20px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-out` `cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out` `cubic-bezier(0.65, 0, 0.35, 1)`, `--duration-press` 120ms, `--duration-ui` 160ms, `--duration-interface-max` 200ms, `--duration-enter` 280ms. Animate only transform and opacity on a brisk ease-out curve under 200ms for UI changes and 280ms for entrances, reserving playful physics for Tara's signature Notch-Drop squash. In Tailwind: `ease-out` for a curve, `duration-(--duration-press)` for a duration; a bare `transition` already uses `--ease-out` and `--duration-press`.
- Gradients: `--gradient-nova-brand`: The single signature brand accent gradient derived from Tara's Nova colourway; use sparingly while neutrals carry the rest of the interface. `--gradient-night-sky-stage`: Dark-mode hero and stage backdrop layering cobalt, magenta, and cyan nebulae over deep night, always finished with star dust and film grain. `--gradient-dark-liquid-glass`: Surface fill for translucent liquid glass panels paired with backdrop blur 24px, saturate 1.4, and an inner white hairline ring. In Tailwind: `bg-(image:--gradient-nova-brand)`.
- Material: liquid glass and grain; how it is built is in `brand/guideline.md`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: not in this repository; the website shows it at `https://starnotch.app/assets/astra/nova/happy@xl.webp`. Never redraw or retype it.
- Mascot Tara: `brand/mascot/mascot.webp`.
  Show the state that fits the moment:
  - **Calm** `brand/mascot/states/1-calm.png`: No coding agents are active and the notch rests quietly at the top of the screen.
  - **Running** `brand/mascot/states/2-running.png`: One or more local coding agents such as Claude Code, Codex, or Cursor are actively working.
  - **Waiting** `brand/mascot/states/3-waiting.png`: An agent pauses on an approval or question and it is strictly the user's turn.
  - **Done** `brand/mascot/states/4-done.png`: An agent task or build finishes cleanly with no further input needed.
  - **Recalling** `brand/mascot/states/5-recalling.png`: Tara reads local Markdown notes, calendar entries, or meeting memory to answer a prompt.
  - **Quiet** `brand/mascot/states/6-quiet.png`: Quiet during meetings is active or the display is in a calm rest period.
  How many per view, the smallest size and where Tara never appears: `brand/mascot-concept.md`.
- Pictures of Starnotch, already in the brand; use them as they are:
  - Starnotch notch control strip features: `brand/visuals/starnotch-product-sheet.svg`
  - How Starnotch handles local agent approvals: `brand/visuals/starnotch-agent-approval-flow.svg`
  - Who uses Starnotch and for what: `brand/visuals/starnotch-users-network.svg`

## Words

Write like this: direct, concrete, calm, restrained, precise.

- Never use exclamation-mark hype, buzzwords like "revolutionize", or empty marketing adjectives.
- Never decorate headings, lists, or UI copy with emojis or cutesy, playful-cheap phrasing.
- Never style labels, headings, or buttons in ALL CAPS.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Use calm, declarative phrasing, avoid exclamation marks and superlatives, and keep verbs grounded and literal. (chosen by a person in v1.0)
- Include 0 bullet points, keep subcopy to one sentence of 12 words or fewer, and apply at least 32px internal padding. (chosen by a person in v1.0)
- Apply border-radius: 24px on the card container, 12px on inner badges, and 9999px pill rounding on the CTA button. (chosen by a person in v1.0)
- Set card background to #FAFAFA, text to #111111, borders to #E5E5E5, and apply the brand accent color only to the CTA button. (chosen by a person in v1.0)
- Use the Nova gradient (#3050ff to #aa59ff) as the single brand color moment and let dark/light neutrals carry all other surfaces; never use the retired live-site blue #4c8dff.
- Reserve magenta (#e246c4) exclusively for 'your turn' states when an agent waits for human action; use #3050ff for running, #27e7b3 for done, #956ce7 for rest, and never display amber in the notch.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
