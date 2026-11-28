# Brand audit

_Qontext · generated from http://qontext.ai/ on 2026-11-28 · brand v1.7_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Drift: Near-duplicate neutral `#f5f5f5` drifts from the dominant `#fafafa` canvas.

- Evidence: Measured light neutral cluster groups `#fafafa` (0.663), `#ffffff` (0.299), and `#f5f5f5` (0.042) within a minimal perceptual distance.
- Suggestion: Consolidate `#f5f5f5` surfaces into `#fafafa` and separate nested UI regions with `#ffffff` contrast or subtle neutral hairlines.

## Drift: Unstyled browser-default link blue (`#0000ee`) leaks into measured anchor styles.

- Evidence: Five measured `<a>` elements report `color: #0000ee` with `decoration: none`, conflicting with the monochrome `#1f232b`/`#717680` and `#412bcf` text palette.
- Suggestion: Set explicit link and visited colors globally using `#1f232b`, `#717680`, or `#412bcf` so browser defaults never surface.

## Drift: Border radii contain duplicate pill tokens and low-frequency corner outliers.

- Evidence: Measured radii include `8px` (0.717), `100px` (0.124), `50px` (0.124), `5px` (0.028), and `32px` (0.007).
- Suggestion: Merge `50px` and `100px` into one pill token (`9999px` or `100px`) and normalize `5px` outliers to `8px`.

## Conflict: Base body line-height is tightly compressed and `h1`/`h2` share identical sizing.

- Evidence: Measured `body` is `14px` with `16px` line-height (1.14 ratio) while `16px` accounts for 80% of all text; both `h1` (weight 500) and `h2` (weight 400) measure `24px`/`32px` at `-0.48px` letter-spacing.
- Suggestion: Set the canonical body style to `16px`/`24px` (1.5 ratio), raise `14px` UI copy line-height to `20px`, and ensure `h1` and `h2` remain clearly distinguished by weight and spacing.

## Intentional: Restrained single-family `Inter` typography with `-0.02em` heading tracking establishes a calm, technical editorial identity.

- Evidence: `Inter` holds 1.0 family weight across the site with consistent negative tracking (`-0.48px` on 24px headings, `-0.32px` on 16px `h3`) and no oversized display headlines.
- Suggestion: Preserve the compact 24px editorial scale and crisp tracking as a signature brand differentiator against loud, oversized SaaS hero typography.
