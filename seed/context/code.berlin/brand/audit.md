# Brand audit

_CODE University of Applied Sciences · generated from https://code.berlin/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Intentional: Near-white surfaces intentionally separate default and de-elevated layers without relying on heavy drop shadows.

- Evidence: Color cluster #ffffff (0.640 combined weight; 54.4% background) and #f4f4f4 (0.530 combined weight; 22.0% background) corresponds directly to --static-background-color-light-default and --dynamic-background-deelevated.
- Suggestion: Keep this two-tone light neutral pair for elevated cards versus recessed containers and degree-list headers.

## Drift: Near-black styling splits between pure black and carbon black, while legacy and third-party cool greys coexist with CODE's pure neutral scale.

- Evidence: Color cluster #000000 (0.251 combined weight across links, button text, and --black) overlaps with #111111 (0.132 background, 0.044 translucent #111111cc, --static-background-color-dark-default); CSS variables also mix achromatic --color-tokens-neutral-* values with cool-tinted --tokens-grey-grey-100 (#f5f6f7) through grey-800 (#2c3034) and HubSpot #fff3f2.
- Suggestion: Consolidate #000000 links, borders, and button text onto #111111 and deprecate the cool --tokens-grey-* tokens in favor of CODE's achromatic neutral palette.

## Drift: Small corner radii drift across near-identical 3px, 4px, and 5px values.

- Evidence: Measured radii include 4px (63.8% weight, --hs-border-radius-md) alongside 5px (23.2% weight) and --hs-border-radius-sm: 3px, in addition to intentional 2px CTA buttons (7.2%) and 9999px pills (5.8%).
- Suggestion: Normalize all 3px and 5px elements to 4px so the radius scale stays strictly 0px, 2px, 4px, and 9999px.

## Conflict: H2 and H3 share identical large display dimensions, while low-frequency off-scale font sizes dilute typographic consistency.

- Evidence: Measured h2 and h3 both render at 54px, weight 400, -1.08px letter-spacing despite --typography-font-size-heading-l: 24px existing in CSS; measured fontSizes also contain minor outliers at 15px (0.6%) and 44px (0.7%).
- Suggestion: Step h3 down to a distinct intermediate heading size (such as 24px or 28px) and snap 15px and 44px outliers to 16px and 40px.

## Conflict: The Usercentrics consent overlay blocks the above-the-fold hero with unbranded third-party styling.

- Evidence: In the 1440x900 screenshot, the consent modal renders default royal-blue text links (Privacy Policy, Legal Notice, More Information), generic sans-serif typography, and pure #000000 action buttons, matching CODE's system only on the #c9fe6e toggle fill.
- Suggestion: Apply CODE's DM Sans Variable and DM Mono fonts, #111111 links, #c9fe6e primary Accept button, and 2px/4px radii to the consent banner theme.
