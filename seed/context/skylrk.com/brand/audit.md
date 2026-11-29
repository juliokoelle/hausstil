# Brand audit

_SKYLRK · generated from https://skylrk.com/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Drift: Hardcoded pure white (#ffffff) drifts from the intentional Cloud White (#fbfbfb) token.

- Evidence: Color cluster pairs #fbfbfb (weight 1.914, --color-white) with un-tokenized #ffffff (weight 0.182, applied across all 5 measured anchor links).
- Suggestion: Replace hardcoded #ffffff link colors with var(--color-white) (#fbfbfb) so all light text and borders share one consistent neutral white.

## Drift: Small corner radii drift between 3px and 4px, while --radius-md and --radius-lg duplicate 8px and omit the 22px pill radius.

- Evidence: Measured radii include 4px (0.333, --radius-sm), 3px (0.167), and 22px (0.333), while CSS variables define both --radius-md: 8px and --radius-lg: .5rem (8px).
- Suggestion: Consolidate 3px radii onto --radius-sm (4px), assign --radius-lg to 16px or 22px (or add --radius-pill: 22px), and remove the duplicate 8px token.

## Drift: Generic browser 'ease' transitions coexist with bespoke cubic-bezier motion tokens.

- Evidence: Measured transitions use generic ease (35.9% weight) alongside --ease-out cubic-bezier(0.23, 1, 0.32, 1) (45.3%) and --ease-in-out cubic-bezier(0.77, 0, 0.175, 1) (18.8%).
- Suggestion: Replace all generic ease declarations with var(--ease-out) or var(--ease-in-out-smooth) so every motion follows a unified deceleration curve.

## Intentional: Liquid-glass navigation pills over a grainy atmospheric canvas form the signature visual system.

- Evidence: Top-left capsules combine #fbfbfb33 fill, 22px border-radius, and a 10-layer sRGB inset/outer specular shadow over a full-bleed stippled sky background.
- Suggestion: Promote the 10-layer liquid-glass box-shadow into a dedicated CSS custom property (e.g., --shadow-glass) paired with --glassy so future modals and tooltips reuse it verbatim.

## Conflict: A 10px monospace body baseline risks readability on longer pages, and the skip-link button uses 0px radius against the 4px input/control system.

- Evidence: Measured body is Suisse Intl Mono at 10px/14px (24.8% weight) with an outlier 12px size (0.8%), while the 'Skip to content' button uses radius: 0px.
- Suggestion: Keep 10px Suisse Intl Mono for uppercase micro-labels and metadata, establish a 12px–14px body scale for multi-line product or checkout copy, and apply var(--radius-sm) to utility buttons.
