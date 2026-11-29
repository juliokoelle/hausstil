# Brand audit

_Gradium · generated from https://gradium.ai/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Drift: Near-duplicate dark grays and pure black proliferate across dark surfaces and text.

- Evidence: Color cluster 1 groups five perceptually close darks: #121314 (0.659), #1d1e21 (0.297), #000000 (0.114), #212225 (0.034), and #18191b (0.018), alongside CSS variable --color-ink-deep (#0c0d0f); #000000 also appears as text (0.015) next to #1d1e21 (0.28).
- Suggestion: Consolidate dark surfaces onto #121314 for base canvases and #1d1e21 for elevated UI cells and dark text, retiring #18191b, #212225, #0c0d0f, and one-off #000000 text fills.

## Drift: Pure white leaks into banners and controls alongside the intentional off-white token.

- Evidence: Color cluster 2 pairs #f2f2f2 (0.209 combined weight; --color-bright) with #ffffff (0.024 background, 0.002 text; --color-white).
- Suggestion: Standardize light fills, play buttons, and primary dark-mode text on #f2f2f2 (--color-bright) and remove stray #ffffff overrides.

## Drift: Fractional and off-grid intermediate border radii cluster around 12px.

- Evidence: Measured radii include 11px (0.005), 11.5px (0.016), 12px (0.038), and 18px (0.032) alongside the clean 4px (0.054), 8px (0.151), and pill (0.703) tiers.
- Suggestion: Snap 11px, 11.5px, and 18px corners to the 12px large radius token (or 16px --radius-2xl for large modals) so all radii sit cleanly on the 4px grid.

## Conflict: Measured h1 computed size and fixed pixel letter-spacing conflict with the 172px hero display text, and body falls back to generic sans-serif.

- Evidence: Measured h1 reports size 16px, lineHeight 16px, and letterSpacing -6.08px (which matches -0.035em at the 172px size measured in fontSizes), while body resolves to generic sans-serif (15px) despite IBM Plex Sans carrying 0.665 of text weight and komuna appearing at 0.012.
- Suggestion: Set the 172px display size directly on the semantic h1 using relative tracking (-0.035em), explicitly bind IBM Plex Sans on body, and deprecate the barely used komuna family unless reserved for a documented badge role.

## Intentional: Transition timing and easing are tightly disciplined across interactive controls.

- Evidence: cubic-bezier(0.4, 0, 0.2, 1) accounts for 0.976 of measured easings, and 0.952 of durations fall cleanly on 0.3s (0.512) and 0.15s (0.44).
- Suggestion: Maintain this crisp two-tier 150ms / 300ms standard ease-in-out system as the baseline for all future product UI.
