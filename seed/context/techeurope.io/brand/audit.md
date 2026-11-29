# Brand audit

_{Tech: Europe} · generated from https://techeurope.io/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Conflict: Subscribe button DOM styling conflicts with dark background.

- Evidence: Measured button data reports background: transparent, color: #000000, and font: 400 12px sans-serif, whereas the screenshot displays Subscribe as #ffffff underlined Kode Mono text.
- Suggestion: Override native button defaults so computed color is #ffffff and font-family is "Kode Mono", monospace at 14px.

## Drift: Minor Inter and sans-serif font leakage outside Kode Mono.

- Evidence: Kode Mono covers 95.5% of measured text, while Inter accounts for 4.5% and the Subscribe button reports sans-serif.
- Suggestion: Enforce "Kode Mono", monospace on all form controls, embeds, and utility wrappers to eliminate Inter and sans-serif drift.

## Drift: Anomalous 48px computed line-height on body element.

- Evidence: Measured body reports 14px font-size with 48px line-height (3.43 ratio), while visible paragraph text renders near 1.5x spacing.
- Suggestion: Set body line-height explicitly to 1.5 (21px) and manage vertical spacing with layout margins instead of inherited line-height.

## Conflict: 10px CSS border-radius clashes with sharp ASCII terminal geometry.

- Evidence: Measured radii shows 10px at 100% weight (including the Subscribe button), contrasting with square +---+ ASCII boxes.
- Suggestion: Reset interactive elements and inputs to 0px border-radius so CSS boxes match the sharp monospace framing.

## Intentional: Disciplined monochrome palette with zero near-duplicate color drift.

- Evidence: Measured backgrounds are 92.5% #09090b, text is 99.7% #ffffff and 0.3% #ffffffb3, and color clusters are none.
- Suggestion: Maintain this strict monochrome contrast system across all future landing pages and sub-brand headers.
