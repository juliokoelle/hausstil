# Brand audit

_Google DeepMind · generated from https://deepmind.google/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Drift: Multiple near-black dark backgrounds compete without a clear semantic hierarchy.

- Evidence: Measured backgrounds split across #18191d (27.9% weight), #2f3034 (18.6% weight), and #121317 (0.6% bg, 44.3% text, --grey-1200), while CSS variables also declare --grey-950 (#101218); the perceptual color cluster flags #121317 (0.449) and #18191d (0.279) as near-duplicates.
- Suggestion: Consolidate dark-section canvases onto #121317 and a single elevated dark surface token (#2f3034), retiring near-duplicate #18191d and #101218.

## Intentional: Close light neutrals #ffffff and #f8f9fc serve distinct, intentional surface roles.

- Evidence: Although #ffffff (0.306 weight) and #f8f9fc (0.255 weight) cluster perceptually, #f8f9fc is explicitly tokenized as --theme-tonal-tonal to create low-contrast tonal surfaces against #ffffff page canvases.
- Suggestion: Preserve both tokens and document that #ffffff is reserved for primary page backgrounds while #f8f9fc is used strictly for tonal cards and secondary pills.

## Drift: Heading levels h2 and h3 share identical computed styles while body base sizes diverge.

- Evidence: Measured h2 and h3 both compute to 20px, weight 500, 29px line-height, and -0.0888px letter-spacing even though 28px (10.9%) and 32px (3.7%) appear in measured font sizes; additionally, body computes to 14.5px while --font-base (17.5px) accounts for 36.7% of text length.
- Suggestion: Bind h2 explicitly to 28px or 32px for clear structural hierarchy, and set default body copy to 17.5px (--font-base) with 14.5px reserved for compact UI and navigation labels.

## Drift: Corner radii include redundant intermediate values across components.

- Evidence: Six radii appear in measured styles: 4px (40.3%), 9999px (22.0%), 16px (17.2%), 8px (10.2%), 24px (9.7%, --shape-corner-lg), and 50% (0.5%).
- Suggestion: Standardize on a four-step radius scale (4px, 16px, 24px, 9999px), migrating 8px elements to 4px or 16px and replacing 50% circles with 9999px.

## Intentional: Elevation is expressed entirely through 1px hairline box-shadow rings rather than soft drop shadows.

- Evidence: 100% of measured shadows have 0px blur and 1px spread: rgba(33, 34, 38, 0.12) 0px 0px 0px 1px (64.3%) and rgba(230, 234, 240, 0.12) 0px 0px 0px 1px (35.7%), matching the #2122260f border token.
- Suggestion: Codify hairline-ring elevation as a core brand rule and forbid blurred drop shadows on cards, buttons, and modals.
