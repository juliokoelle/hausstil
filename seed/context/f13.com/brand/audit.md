# Brand audit

_F13 · generated from https://f13.com/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Drift: Near-duplicate light gray surfaces (#f0f0f0 and #f5f5f5) split neutral container fills with barely perceptible contrast.

- Evidence: Color cluster shows #f0f0f0 (background weight 0.499), #f5f5f5 (weight 0.272), and #ffffff (weight 0.120), backed by two CSS tokens only 5 RGB steps apart (--surface-active: #f0f0f0 and --surface-inset: #f5f5f5).
- Suggestion: Consolidate tinted light panels onto #f0f0f0 against the #ffffff canvas and retire #f5f5f5 so surface hierarchy remains crisp and unmistakable.

## Drift: Untokenized dark charcoal #222222 appears in both backgrounds and text outside the defined monochrome CSS variables.

- Evidence: #222222 accounts for 10.3% of measured background area and 4.5% of text length, while CSS variables only define --foreground: #000 (73.8% text) and --muted: #8c8c8c (21.7% text).
- Suggestion: Map #222222 text to #000000 (--foreground) and either codify an explicit dark-surface variable or revert dark sections to the white and #f0f0f0 drafting palette.

## Drift: Embedded SVG specimen text leaks stray fonts and sub-10px or fractional font sizes into page-level DOM measurements.

- Evidence: Measured styles include Helvetica (0.3% weight) alongside saans (99.7%), plus micro and fractional sizes 4px (1.3%), 5px (0.9%), 6px (5.6%), 8px (0.5%), and 22.17px (0.4%).
- Suggestion: Scope specimen SVG typography inside isolated viewBox frames so embedded graphic examples do not pollute global typography metrics or CSS inheritance.

## Intentional: Sharp 0px corners, zero drop shadows, and 1px #8c8c8c hairlines establish a cohesive precision-drafting workspace aesthetic.

- Evidence: Both measured CTA buttons use 0px radius, shadows array is empty ([]), 100% of measured borders are #8c8c8c, and circular radii (50% and 3.35544e+07px) are reserved for small markers and dots.
- Suggestion: Preserve 0px rectangular geometry and flat hairline framing across all future documentation, API console, and web app components.

## Intentional: Uniform regular weight (400) saans across headings, body, and buttons creates a disciplined Swiss-technical visual voice.

- Evidence: Measured h1 (24px), h2 (24px), body (12px), and primary buttons (400 12px saans) all render at weight 400, distinguishing hierarchy through size and 0.24px heading tracking.
- Suggestion: Keep weight 400 as the universal UI default and restrict --font-weight-medium (500) to dense tabular data only when necessary for scanability.
