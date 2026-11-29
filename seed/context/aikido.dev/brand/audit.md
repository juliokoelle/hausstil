# Brand audit

_Aikido Security · generated from https://aikido.dev/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Drift: Near-duplicate off-white backgrounds fragment light surface styling.

- Evidence: Measured light surfaces cluster across #f5f5f5 (0.106 bg weight) and #ededed (0.004) alongside the tokenized --surface--carbon--5 (#f5f5f6, 0.035).
- Suggestion: Replace hardcoded #f5f5f5 and #ededed backgrounds with --surface--carbon--5 (#f5f5f6) so all light surfaces share one consistent cool carbon tint.

## Drift: Competing gray border and muted-text values exist from two overlapping neutral scales.

- Evidence: Color clusters reveal #b9b9b9 (0.403 border weight), #bfbfc8 (0.085), #c9c9cf (0.009), #d6d6dc (0.009), and #e5e5e5 (0.001) coexisting alongside --surface--carbon--20 (#e5e5e9, 0.056).
- Suggestion: Consolidate ad-hoc light grays (#b9b9b9, #bfbfc8, #c9c9cf, #d6d6dc, #e5e5e5) into a single light-mode border token (#e5e5e9) and muted text token (#757575).

## Drift: Legacy dark ink and purple variables linger alongside the primary brand tokens.

- Evidence: CSS defines --body-black (#010024, used on the 'Book a Demo' button and links) near --primary--aiki--140 (#141031) and #111111, plus legacy --_colors---brand--purple-900 (#7b61ff) and #a397f8 alongside --primary--aiki--100 (#6551f3), along with dozens of '<deleted|variable-...>' Webflow CSS variables.
- Suggestion: Migrate all #010024 references to #141031 (brand ink) or #111111 (neutral ink), standardize interactive purple on #6551f3, and purge deleted Webflow CSS variables.

## Drift: Monospace font naming is split across two declarations, and fluid root scaling yields fractional pixel sizes.

- Evidence: Measured fonts split monospace text between 'Geist Mono' (0.038 weight) and 'Geistmono' (0.016 weight), while fluid scaling computes sizes like 15.1459px, 13.2527px, and 79.516px at 1440px.
- Suggestion: Normalize all 'Geistmono' declarations to 'Geist Mono' and clamp root fluid sizing at desktop breakpoints so UI text lands on clean 16px/14px steps.

## Conflict: Organization count social proof contradicts itself across the homepage and blog.

- Evidence: The homepage hero states 'Trusted by 150k+ orgs', the section immediately below reads 'Join over 50k orgs and 100K devs worldwide', and blog templates repeat 'Trusted by 100k+ teams'.
- Suggestion: Bind the customer count to a single shared CMS variable ('Trusted by 150k+ orgs') across all landing pages, banners, and blog CTAs.

## Intentional: Clear geometric separation distinguishes conversion CTAs from structural product tabs.

- Evidence: Primary and secondary CTAs ('Start for Free', 'Book a Demo') consistently use full pills (151.459px / 999px radius), while product tabs ('aikido /code', etc.) use 7.57px (~8px) corners and agent pills use 15.15px (~15px).
- Suggestion: Keep the pill-for-actions vs. 8px–15px rounded-rectangle-for-containers convention, and clean up minor one-off radii (1.5px, 5.3px).
