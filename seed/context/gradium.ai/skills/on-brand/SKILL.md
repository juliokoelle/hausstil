---
name: gradium-on-brand
description: "Use before creating anything Gradium shows to the outside world: copy, slides, pages, emails, graphics and code. Gives Gradium's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for Gradium

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-text); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-text font-display text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-text`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Ice Blue `#aed2ff`, `--color-secondary` Signal Violet `#d895ff`, `--color-accent` Acid Lime `#daff52`, `--color-background` Deep Ink `#121314`, `--color-surface` Slate Cell `#1d1e21`, `--color-text` Bright Alabaster `#f2f2f2`, `--color-muted` Muted Ash `#7e7e7e`, `--color-border` Hairline Graphite `#37383a`. The same colors by name: `--color-deep-ink`, `--color-slate-cell`, `--color-bright-alabaster`, `--color-muted-ash`, `--color-hairline-graphite`, `--color-ice-blue`, `--color-signal-violet`, `--color-acid-lime`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- Gradium is a dark brand, and the files set `color-scheme: dark`. It has no light mode: if you need one, ask a person instead of inventing it.
- Type: `--font-display` favorit, `--font-body` IBM Plex Sans, `--font-mono` IBM Plex Mono. Load favorit and IBM Plex Sans and IBM Plex Mono yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-display`, `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 24, 32, 48, 64 px (`--space-4` to `--space-64`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-6`, `p-8`, `p-12`, `p-16`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 4px, `--radius-md` 8px, `--radius-lg` 12px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-standard` `cubic-bezier(0.4, 0, 0.2, 1)`, `--ease-decelerate` `cubic-bezier(0, 0, 0.2, 1)`, `--duration-fast` 150ms, `--duration-base` 300ms, `--duration-slow` 500ms. UI controls transition briskly at 150ms to 300ms with standard ease-in-out timing to echo real-time sub-50ms audio responsiveness against fluid organic background particle motion. In Tailwind: `ease-standard` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-standard` and `--duration-fast`.
- Material: liquid glass; how it is built is in `brand/guideline.md`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: not in this repository; the website shows it at `https://gradium.ai/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Fnav-drop-image-products.fa22e7dc.webp&w=1920&q=75`. Never redraw or retype it.
- Mascot Rado: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Composed** `brand/mascot/states/1-composed.png`: Default idle state while a session is connected and awaiting the next turn.
  - **Listening** `brand/mascot/states/2-listening.png`: Capturing live user speech over WebSocket or 8 kHz telephony input.
  - **Speaking** `brand/mascot/states/3-speaking.png`: Streaming the first audio chunk and delivering active TTS output.
  - **Translating** `brand/mascot/states/4-translating.png`: Running real-time speech-to-speech translation across source and target languages.
  - **Confirmed** `brand/mascot/states/5-confirmed.png`: API handshake succeeds, voice cloning completes, or a latency benchmark clears target.
  - **Fault** `brand/mascot/states/6-fault.png`: Audio stream drops, WebSocket disconnects, or input format fails validation.
  How many per view, the smallest size and where Rado never appears: `brand/mascot-concept.md`.
- Pictures of Gradium, already in the brand; use them as they are:
  - Gradium Text-to-Speech core capabilities: `brand/visuals/gradium-tts-product-sheet.svg`
  - How Gradbot real-time voice agents work: `brand/visuals/gradbot-voice-agent-flow.svg`
  - Gradium position in real-time voice AI: `brand/visuals/voice-ai-competitive-matrix.svg`
  - Gradium offices and data residency regions: `brand/visuals/gradium-geographic-footprint.svg`
  - Gradium key company milestones: `brand/visuals/gradium-company-timeline.svg`
  - Who uses Gradium voice AI: `brand/visuals/gradium-customer-network.svg`

## Words

Write like this: technical, direct, evidence-driven, pragmatic, confident.

- Do not use vague AI hype adjectives such as magical, revolutionary, or game-changing.
- Do not obscure latency-versus-accuracy trade-offs behind generic marketing slogans.
- Do not pad announcements or documentation with corporate preambles.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Keep copy understated and factual; use zero exclamation marks, superlatives, or promotional adjectives. (chosen by a person in v1.0)
- Render only headline, one-sentence subhead, and CTA with zero bullets and at least 32px internal card padding. (chosen by a person in v1.0)
- Set card container border-radius to 24px and CTA button border-radius to 9999px. (chosen by a person in v1.0)
- Use a neutral background (#FFFFFF or #F8FAFC) with dark text (#0F172A) and apply the brand color only to the CTA button fill. (chosen by a person in v1.0)
- Use #121314 as the primary page background, #1d1e21 for elevated dark cells and dark button text, #f2f2f2 for primary foreground text and light buttons, and #7e7e7e for secondary copy.
- Animate UI state transitions using cubic-bezier(0.4, 0, 0.2, 1) at 150ms for hover, focus, and control feedback and 300ms for tab or container transitions.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
