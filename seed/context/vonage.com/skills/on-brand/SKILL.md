---
name: vonage-on-brand
description: "Use before creating anything Vonage shows to the outside world: copy, slides, pages, emails, graphics and code. Gives Vonage's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for Vonage

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-text); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-text font-heading text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-text`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Vonage Black `#000000`, `--color-background` Pure White `#ffffff`, `--color-text` Charcoal Ink `#313131`, `--color-border` Hairline Gray `#d9d9d9`. The same colors by name: `--color-vonage-black`, `--color-pure-white`, `--color-charcoal-ink`, `--color-hairline-gray`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- Vonage is a light brand, and the files set `color-scheme: light`. It has no dark mode: if you need one, ask a person instead of inventing it.
- Type: `--font-heading` system-ui, `--font-body` system-ui, `--font-mono` monospace. Sizes: `--text-h1`, `--text-h2`, `--text-body`, `--text-small`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 24, 32, 48, 64 px (`--space-4` to `--space-64`) on a 8px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-6`, `p-8`, `p-12`, `p-16`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 0px, `--radius-md` 0px, `--radius-lg` 0px (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`).
- Motion: . No motion tokens were measured because the capture hit a static Cloudflare security interstitial; keep UI transitions minimal and functional until live marketing CSS is captured.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: not in this repository; the website shows it at `https://www.vonage.com/favicon.ico`. Never redraw or retype it.
- Mascot Vea: `brand/mascot/candidates/r1-1.png`.
  Show the state that fits the moment:
  - **Calm** `brand/mascot/states/1-calm.png`: Default resting state on documentation covers, developer onboarding panels, and quiet product headers.
  - **Attentive** `brand/mascot/states/2-attentive.png`: A developer focuses an API sandbox field, edits a channel parameter, or opens a configuration drawer.
  - **Routing** `brand/mascot/states/3-routing.png`: An SMS, WhatsApp, Voice, Video, or Verify API request is actively in flight or awaiting a webhook callback.
  - **Verified** `brand/mascot/states/4-verified.png`: An API call returns HTTP 200, Silent Authentication completes, or free developer trial credit activates.
  - **Blocked** `brand/mascot/states/5-blocked.png`: Fraud Defender flags a SIM swap or suspicious request, an API key fails validation, or a rate limit triggers.
  - **Idle** `brand/mascot/states/6-idle.png`: A workspace has no active channels configured yet, a session sits quiet, or a missing content slot needs a calm fallback.
  How many per view, the smallest size and where Vea never appears: `brand/mascot-concept.md`.
- Pictures of Vonage, already in the brand; use them as they are:
  - Vonage Platform Core Capabilities: `brand/visuals/vonage-platform-overview.svg`
  - How Vonage Verify API Validates Customers: `brand/visuals/verify-api-workflow.svg`
  - Vonage Headquarters and Founding Location: `brand/visuals/vonage-new-jersey-roots.svg`
  - Vonage Company Milestones 1998 to 2026: `brand/visuals/vonage-company-milestones.svg`
  - Who Uses Vonage Across Industries: `brand/visuals/vonage-customer-ecosystem.svg`

## Words

Write like this: confident, approachable, clear, developer-friendly, solution-oriented.

- Do not obscure pricing structures or hide whether messaging, voice, or carrier fees apply separately.
- Do not write stiff, bureaucratic telecom prose when addressing developers or explaining programmable APIs.
- Do not list technical capabilities without connecting them to omnichannel journeys, conversion, or fraud protection.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Write headlines and body copy in plain declarative sentences; avoid exclamation marks, superlatives, and action-heavy verbs. (chosen by a person in v1.0)
- Limit the card to 1 headline, 1 subheadline under 16 words, 1 CTA, and 0 bullets with at least 24px vertical spacing. (chosen by a person in v1.0)
- Set the card container border-radius to 0px (max 2px) and the CTA button border-radius to 0px. (chosen by a person in v1.0)
- Use a #FFFFFF or #F8F9FA card background with #111111 text, applying the brand color exclusively to the CTA button fill. (chosen by a person in v1.0)
- Pair short, punchy two-part headlines (e.g., 'Maximum value. Total transparency.') with a single clarifying sentence that explicitly names supported channels like RCS, WhatsApp, SMS, Voice, Video, or Email.
- Place the solid black Vonage V monogram (#000000, Vonage_V_Logo_Black.svg) on #ffffff light surfaces and include registered trademark notation (VONAGE® and the V logo®) in legal footers.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
