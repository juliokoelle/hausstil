# Brand audit

_Starnotch · generated from https://starnotch.app/ on 2026-11-28 · brand v1.7_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Conflict: The live website still ships the retired v1 blue accent and amber warning tokens instead of the internal v2 Nova and Turn Magenta palette.

- Evidence: Live CSS declares --accent: #4c8dff, --accent-fill: #2f6fea, --accent-ink: #86b2ff, and --wait: #e9a23b, whereas inside:brand-direction.md explicitly replaces #4c8dff with Nova (#3050ff to #aa59ff), assigns #e246c4 to waiting states, and the changelog removes amber from the notch.
- Suggestion: Replace all #4c8dff, #2f6fea, #86b2ff, and #e9a23b occurrences with the v2 Nova gradient, #e246c4 waiting accent, and dual-theme tokens from inside:site-v2-tokens.css.

## Drift: Live dark surfaces and light inks fracture into near-duplicate color clusters instead of clean token steps.

- Evidence: Measured dark backgrounds scatter across #05060c (36.2%), #060607 (16.4%), #0f1118 (10.3%), #000000 (5.3%), #07080c (2.1%), and #0b0c12 (1.2%), while light text splits across #f1f2f6 (11.8%), #fffffff0 (8.4%), and #9a9eab (7.6%) alongside canonical #dcdce1 (60.4%) and #ffffff (1.1%).
- Suggestion: Consolidate all dark layers onto the three v2 night neutrals (#030309 canvas, #0c0c14 surface, #14141e raised) and normalize text to #ffffff, #dcdce1, and #9d9dab.

## Drift: Embedded scaled mockups leak fractional border radii and sub-9px font sizes into the live page's measured styles.

- Evidence: Measured radii include 6.1576px (10.9%), 4.23335px (10.9%), 5.37px (9.6%), 7.16px, 4.475px, 5px, 8px, and 16px, and font sizes include 8.95px, 7.697px, 8.055px, 12.6px, and 14.5px rather than the v2 7px/10px/14px/20px radii and integer type ramp.
- Suggestion: Isolate scaled preview mockups from global UI tokens and snap all page controls and cards to the canonical 7px, 10px, 14px, 20px, and 999px radius tokens.

## Conflict: Live transition easing and upper durations diverge from the v2 motion specification.

- Evidence: Live CSS uses cubic-bezier(0.22, 1, 0.36, 1) (86.3% weight) and includes 0.9s (5.0%) and 0.3s (3.3%) durations, while inside:brand-direction.md and inside:site-v2-tokens.css mandate cubic-bezier(0.23, 1, 0.32, 1) with ceilings of 200ms for UI changes and 280ms for entrances.
- Suggestion: Update --ease to cubic-bezier(0.23, 1, 0.32, 1) and cap all non-ambient UI transitions at 200ms and entrances at 280ms.

## Intentional: Native Apple font families and tight medium-weight heading tracking align closely with macOS product precision.

- Evidence: Measured fonts are 97.8% -apple-system and 2.2% SF Mono, with 500-weight headings at 56px/-1.904px (h1), 40px/-1.04px (h2), and 20px/-0.24px (h3); only the live body element's 30px size conflicts with --fs-base: 16px.
- Suggestion: Retain the SF Pro Display / SF Pro Text / SF Mono stack and tight display tracking in v2 while setting the root body size to 16px and isolating 30px as a dedicated lead-copy style.
