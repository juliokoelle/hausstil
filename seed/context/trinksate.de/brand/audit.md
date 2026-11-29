# Brand audit

_SATE · generated from https://trinksate.de/ on 2026-11-29 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Drift: Pure black #000000 is used for inverted button text instead of the brand's charcoal base #0a0a0b, creating a third near-black tone in the dark cluster.

- Evidence: Measured dark color cluster contains #141416 (0.555), #0a0a0b (0.306), and #000000 (0.148), with primary buttons using #000000 (--color-black) while the page base is #0a0a0b (--color-base).
- Suggestion: Replace #000000 button ink with --color-base (#0a0a0b) so dark tones stay consolidated on two intentional tokens (#0a0a0b and #141416).

## Intentional: Strict dark monochrome UI creates maximum contrast for golden bottle photography and reinforces the matte-black bottle label identity.

- Evidence: Measured backgrounds are exclusively #141416 (55.5%), #0a0a0b (30.6%), and #ffffff (13.9%), with --color-accent-400 set to #fff and --color-accent-300 set to #e5e5e5.
- Suggestion: Maintain this monochrome system across shop, store-finder, and B2B flows rather than introducing bright UI accent colors.

## Drift: Container corner radii span four non-pill values across CSS tokens and measured elements, with 32px appearing rarely.

- Evidence: Measured non-pill radii include 24px (0.227), 16px (0.182), and 32px (0.045), alongside --radius-xl (12px) defined in CSS variables.
- Suggestion: Consolidate non-pill corners onto two clear tiers—16px for cards and 24px for featured media—while retaining 9999px pills for all buttons and nav chips.

## Intentional: Tight-tracked geometric Space Grotesk display headlines contrast effectively against relaxed Inter body copy.

- Evidence: h1 measures 96px Space Grotesk (weight 700, 1.02 line-height, -2.4px tracking) and h2 measures 48px (1.0 line-height, -1.2px tracking), while body text is 18px Inter (1.625 line-height, 82.2% of total text).
- Suggestion: Keep Space Grotesk strictly on headings and display callouts, and Inter for all UI controls and body paragraphs.

## Drift: Nine distinct measured font sizes—including near-unused 24px—and an undocumented red CSS variable indicate minor Tailwind utility sprawl.

- Evidence: Measured fontSizes include 24px at 0.004 weight alongside 12px, 14px, 16px, 18px, 20px, 36px, 48px, and 96px, and cssVariables include --color-red-400 (oklch(70.4% .191 22.216)) without a measured visible use.
- Suggestion: Prune rare one-off sizes like 24px into the core scale (12/14/18/20/48/96px) and scope --color-red-400 explicitly to form error states if needed.
