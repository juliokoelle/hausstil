---
name: trinksate-on-brand
description: "Use before creating anything SATE shows to the outside world: copy, slides, pages, emails, graphics and code. Gives SATE's tokens as files for CSS, Tailwind and design tools, its logo, mascot and pictures, its voice and rules, how to check the work, and when a person decides."
---

# Working on-brand for SATE

Brand v1.0. Paths are relative to the root of this context repository, two folders above this file; without the files, the inherit MCP server tools named below return the same. Read `brand/guideline.md` (when present), `brand/voice.md` and `brand/rules.md` first. Never edit a file here: every one is rebuilt from the brand when it changes.

## Code: the token files, never copied values

| Where you build | Use | For example |
|---|---|---|
| CSS, HTML, any framework | `brand/tokens.css` | `color: var(--color-primary); font-family: var(--font-body);` |
| Tailwind CSS v4 | `brand/tailwind.css`, imported after `@import "tailwindcss";` | `bg-background text-primary font-display text-h1 rounded-md` |
| Figma, Style Dictionary, other design tools | `brand/tokens.json` | W3C Design Tokens (DTCG) |

On the inherit MCP server, `get_tokens` with format `css`, `tailwind` or `json` returns these three files.

Code that uses the tokens follows every correction; a copied hex value does not. Prefer the role tokens (`--color-primary`): a correction can rename or remove a color, and its name token goes with it.

- Colors by role: `--color-primary` Chalk White `#ffffff`, `--color-background` Night Base `#0a0a0b`, `--color-surface` Club Surface `#141416`, `--color-muted` Silver Mist `#e5e5e5`. The same colors by name: `--color-night-base`, `--color-club-surface`, `--color-chalk-white`, `--color-silver-mist`. There are no others: in Tailwind, never reach for its default palette (`bg-blue-500`).
- SATE is a dark brand, and the files set `color-scheme: dark`. It has no light mode: if you need one, ask a person instead of inventing it.
- Type: `--font-display` Space Grotesk, `--font-body` Inter. Load Space Grotesk and Inter yourself (Google Fonts or the company's own files); system fonts need nothing. Sizes: `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`, `--text-small`, `--text-caption`, each with its line height, letter spacing and weight beside it (`--text-h1--line-height`); in Tailwind, `text-h1` sets all four.
- Spacing: the steps 4, 8, 12, 16, 20, 24, 32, 48, 64, 96 px (`--space-4` to `--space-96`) on a 4px grid (`--space-unit`). In Tailwind they are `p-1`, `p-2`, `p-3`, `p-4`, `p-5`, `p-6`, `p-8`, `p-12`, `p-16`, `p-24`, the same numbers for gap, margin and size. Stay on these steps.
- Radii: `--radius-sm` 16px, `--radius-md` 24px, `--radius-lg` 32px, `--radius-pill` for pills (Tailwind: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`).
- Motion: `--ease-standard` `cubic-bezier(0.4, 0, 0.2, 1)`, `--ease-marquee` `linear`, `--duration-fast` 150ms, `--duration-base` 200ms, `--duration-marquee` 28000ms. UI controls snap with crisp 150–200ms standard-eased transitions while a continuous 28-second linear marquee gives the brand a steady club-ticker pulse. In Tailwind: `ease-standard` for a curve, `duration-(--duration-fast)` for a duration; a bare `transition` already uses `--ease-standard` and `--duration-fast`.

## Logo, mascot and pictures

On the inherit MCP server, `get_assets` returns each of these with its URL.

- Logo: not in this repository; the website shows it at `https://trinksate.de/favicon.svg`. Never redraw or retype it.
- Mascot Sami: `brand/mascot/candidates/r2-1.png`.
  Show the state that fits the moment:
  - **Standby** `brand/mascot/states/1-standby.png`: Default resting state on footer sign-offs, idle cards, and secondary informational pages.
  - **Arrive** `brand/mascot/states/2-arrive.png`: Greeting visitors on city launch visuals, new stockist announcements, or first-time Store Finder loads.
  - **Pour** `brand/mascot/states/3-pour.png`: Confirming a completed shop order, cart addition, or submitted hospitality partner inquiry.
  - **Scan** `brand/mascot/states/4-scan.png`: Waiting on geolocation or displaying a no-stockist-yet postcode inside the Store Finder.
  - **Pause** `brand/mascot/states/5-pause.png`: Appearing on the 16+ age-verification prompt, sold-out stock notices, or temporary service stops.
  - **Bounce** `brand/mascot/states/6-bounce.png`: Flagging fresh weekend techno and culture calendar drops or a newly added club partner.
  How many per view, the smallest size and where Sami never appears: `brand/mascot-concept.md`.
- Pictures of SATE, already in the brand; use them as they are:
  - How SATE Secco Mate reaches consumers: `brand/visuals/sate-production-to-serving-flow.svg`
  - SATE headquarters and active German cities: `brand/visuals/sate-german-cities-map.svg`
  - Who stocks and drinks SATE Secco Mate: `brand/visuals/sate-customer-and-venue-network.svg`

## Words

Write like this: direct, community-rooted, unpretentious, energetic, honest.

- Do not use formal corporate German ('Sie') or stiff beverage-industry marketing jargon.
- Do not exaggerate claims or omit mandatory 16+ responsible-drinking, alcohol (5,4 % vol), and caffeine disclosures.
- Do not use generic lifestyle clichés disconnected from local club and music culture.

The voice in full, with words to use and to avoid: `brand/voice.md`. On the inherit MCP server, `get_examples` returns on-brand copy to start from (a landing hero, a social post, an email) and what the website does that you should not copy.

## Rules

Follow every rule in `brand/rules.md`. Where two disagree, the one a person corrected wins, then one a person chose, then the newer one. The most important:

- Write plain, declarative sentences with zero exclamation marks and no hype adjectives. (chosen by a person in v1.0)
- Include 0 bullet points, keep copy under 25 words total, and apply at least 32px card padding. (chosen by a person in v1.0)
- Set border-radius: 24px on the card container and border-radius: 9999px on the CTA button. (chosen by a person in v1.0)
- Fill 100% of the card background with the primary brand color, paired with high-contrast text and an inverted CTA button. (chosen by a person in v1.0)
- Set all headings (h1, h2, h3) in Space Grotesk with weight 700 for h1 (96px, 1.02 line-height) and h2 (48px, 1.0 line-height), applying -0.025em letter-spacing to both.
- Use #0a0a0b as the default page background and #141416 for elevated surfaces such as cards and marquee bands.

## Before you hand anything over

Check it. On the inherit MCP server, `check_output` checks colors, fonts and contrast exactly and judges tone and fit; without it, check against `brand/rules.md` yourself. If the verdict is fix, use `fix_output` or change the work and check again. If it says a person is needed, or you are unsure about tone or fit, stop and ask a person.

## When the brand itself seems wrong

Do not change the brand yourself: no colors, fonts, sizes or rules of your own, and no edits in this repository. Write the correction as one plain sentence, what is off and what it should be. On the inherit MCP server, call `propose_correction` with it: the proposal waits on the showroom until the owner applies it, and changes nothing before. Without the MCP server, give the sentence to a person. Use `correct_brand` only with a person's own words, when they ask you to change the brand. An applied correction becomes a rule and a new version, and every file here follows.
