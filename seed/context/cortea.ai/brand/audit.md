# Brand audit

_Cortea · generated from https://cortea.ai/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Drift: Near-black dark neutrals are duplicated across closely spaced values instead of standardizing on Charcoal Ink.

- Evidence: The dark color cluster pairs #151514 (weight 0.948, --swatch--neutral-1000) with #21211f (weight 0.075, --swatch--neutral-950), while CSS variables also define redundant dark swatches --swatch--dark-900 (#1f1d1e) and --swatch--dark-800 (#2f2b2d).
- Suggestion: Consolidate dark backgrounds onto #151514 and remove near-duplicate dark swatches (#21211f, #1f1d1e) from the token sheet.

## Drift: Cool translucent gray fills and default third-party library colors diverge from the warm ivory and stone palette.

- Evidence: Measured backgrounds include cool grays #f8f8f8d1 (weight 0.016) and #e8e8e8e0 (weight 0.007), alongside CSS variables --swatch--light-200 (#ebebeb) and --swiper-theme-color (#007aff).
- Suggestion: Replace cool gray overlays with warm translucent mixes of #fdfcf8 or #f1f0ed, and override --swiper-theme-color with #151514.

## Drift: Serif display headings declare a sans-serif fallback, and the base body element lacks explicit ABC Diatype styling.

- Evidence: Measured h1 and h2 font stacks end in sans-serif ("Tiempos Text", "Palatino Linotype", sans-serif), and the body element reports generic sans-serif at 15px/24px even though 68.4% of page text renders in ABC Diatype and 16px carries 0.444 weight.
- Suggestion: Update the Tiempos Text fallback to "Palatino Linotype", Georgia, serif and set "ABC Diatype", Arial, sans-serif at 16px (1rem) directly on body.

## Drift: Non-pill components exhibit fractional pixel border radii that do not align cleanly with the tokenized radius system.

- Evidence: Measured radii include 10.08px (weight 0.045) and 6.08px (weight 0.045) alongside 1440px pills (weight 0.909), while CSS defines --radius--main: 1rem (16px).
- Suggestion: Standardize non-pill component corners onto integer tokens (6px, 10px, and 16px) to eliminate fractional rendering discrepancies.

## Intentional: Regular-weight serif headlines paired with a crisp grotesque UI font establish high-trust editorial authority.

- Evidence: Tiempos Text (weight 0.307, 400 weight, -0.02em tracking) is reserved for h1/h2 display statements while ABC Diatype (0.684) handles h3, controls, and body text, supplemented by sparse ABCDiatype Mono (0.009).
- Suggestion: Preserve this strict typographic division and avoid introducing bold serif weights or additional font families.

## Intentional: Three warm off-white surface tiers create quiet section separation without heavy boxes or shadows.

- Evidence: The light color cluster (#fdfcf8 at 0.577, #f1f0ed at 0.197, #f6f1e0 at 0.040) maps directly to the primary canvas, --_theme---background-2, and --_theme---background-3, paired with subtle #0000000f hairlines.
- Suggestion: Retain these three warm surface tokens for canvas, secondary band, and editorial highlight roles.
