# Brand audit

_Raycast · generated from https://raycast.com/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Drift: Near-duplicate dark canvas grays and two almost identical brand red tokens coexist across measured styles and CSS variables.

- Evidence: Color cluster pairs #07080a (0.337 weight) with #111214 (0.027), while CSS tokens also define #0c0d0f (--grey-800) and #101111 (--color-bg-100); similarly, --red-dark (#ff6363, measured in borders/links) drifts from --color-red (#ff6161).
- Suggestion: Standardize page backgrounds on #07080a, elevated frames on #1b1c1e, and all brand red usages on #ff6363, deprecating #111214, #0c0d0f, #101111, and #ff6161.

## Drift: Monospace and system UI font families are fragmented across three secondary stacks.

- Evidence: Measured text includes GeistMono (0.069), SF Pro Text (0.04), and jetBrainsMono (0.001), while --monospace-font still references jetBrainsMono despite GeistMono carrying nearly all visible monospace copy.
- Suggestion: Point --monospace-font to GeistMono exclusively and migrate stray SF Pro Text labels into Inter to keep the type system to two intentional families.

## Conflict: Measured heading sizes invert semantic hierarchy between h2 and h3.

- Evidence: Measured h2 renders at 20px (weight 500, letter-spacing 0.2px) while h3 renders larger at 24px (weight 500, letter-spacing 0.2px).
- Suggestion: Enforce a strictly descending heading scale (such as h1 64px, h2 32px, h3 24px, h4 20px) so DOM semantics match visual hierarchy.

## Drift: Mid-range corner radii cluster inconsistently at 10px, 11px, and 12px alongside conflicting radius CSS variables.

- Evidence: Measured radii include 11px (0.226 weight), 12px (0.192), and 10px (0.07) while buttons use 8px (--rounding-normal) and CSS defines both --rounding-md: 12px and --radius-md: 6px.
- Suggestion: Snap 10px and 11px corners to the intentional 8px (buttons/list rows) or 12px (cards/panels) steps and remove the conflicting --radius-md: 6px alias.

## Intentional: Motion timing is strongly unified around a crisp, fast-decelerating bezier curve.

- Evidence: cubic-bezier(0.23, 1, 0.32, 1) accounts for 71% of measured transitions, paired primarily with 0.2s (42.4%) and 0.4s (36.6%) durations.
- Suggestion: Expose cubic-bezier(0.23, 1, 0.32, 1) and the 200ms/300ms/400ms steps as shared CSS custom properties so the remaining generic ease (18.5%) transitions adopt the signature feel.
