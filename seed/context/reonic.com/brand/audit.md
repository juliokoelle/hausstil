# Brand audit

_Reonic · generated from https://reonic.com/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Drift: Near-duplicate warm off-white backgrounds fragment the light canvas palette.

- Evidence: Measured light cluster spans #fdfdfb (weight 0.657), #ffffff (0.370), #fbfaf7 (0.153), and #f7f5ef (0.016) within a narrow perceptual distance.
- Suggestion: Consolidate #fbfaf7 and #f7f5ef onto the primary #fdfdfb canvas and restrict #ffffff strictly to elevated cards and UI screens.

## Drift: Third-party WhatsApp mockup colors leak two near-duplicate greens and a one-off beige into global page styles.

- Evidence: Measured background colors include #d9fdd3 (weight 0.002), #dcf8c6 (weight 0.002), and #e5ddd5 (weight 0.006) from the embedded phone chat demo.
- Suggestion: Scope chat-demo colors locally inside the mockup component and standardize the two WhatsApp message greens to a single value.

## Conflict: Top-level navigation buttons use warm espresso (#2d1800) while headings, body text, logo, and CTAs use cool charcoal (#1b1d20).

- Evidence: All four navigation dropdown buttons measure color #2d1800 (0.02 text weight), whereas primary text and CTAs measure #1b1d20 (0.486 text, 0.286 background).
- Suggestion: Either document #2d1800 explicitly as the secondary warm-ink token across navigation or unify nav labels onto #1b1d20 for visual consistency.

## Drift: Near-duplicate border radii dilute the tokenized Tailwind radius scale.

- Evidence: Measured radii include 14px (weight 0.153) alongside tokenized 16px (--radius-2xl, weight 0.168), and 56px (0.029) alongside 58px (0.029).
- Suggestion: Snap 14px surfaces to 16px (--radius-2xl) or 10px (--radius-lg) and standardize device-frame radii to one consistent value.

## Conflict: Computed H1 metrics diverge from its visual rendering and small off-scale font sizes create type sprawl.

- Evidence: Measured h1 computes as 50px with weight 400 and 40px line-height (0.8 ratio) despite rendering bold with comfortable multi-line spacing; rare 11px (0.004), 13px (0.015), and 15px (0.004) sizes appear alongside 12px/14px/16px.
- Suggestion: Apply explicit bold weight (600-700) and a clean 1.05-1.1 line-height directly on the h1 token, and collapse 11px/13px/15px text onto the 12px/14px/16px scale.

## Intentional: Interactive transitions follow a remarkably disciplined timing curve and duration baseline.

- Evidence: cubic-bezier(0.4, 0, 0.2, 1) accounts for 91.4% of measured transitions and 0.15s accounts for 57.1% (--default-transition-duration).
- Suggestion: Preserve the 150ms cubic-bezier(0.4, 0, 0.2, 1) default as a strict design-system guardrail across all new interactive modules.
