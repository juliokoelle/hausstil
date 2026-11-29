# Brand audit

_Arbio · generated from https://arbio.com/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Drift: Near-duplicate dark grays split secondary surfaces and controls across perceptually identical hex values.

- Evidence: Color cluster #2f2f2f (0.004 weight, --color-dark-20 / --background-button-secondary) and #303030 (0.001 weight, --color-dark-10 / --background-inverse / --background-thumbnail) differ by 1 RGB unit; CSS variables also define --color-dark-40: #2c2c2c.
- Suggestion: Consolidate #303030 and #2c2c2c into the canonical #2f2f2f secondary dark token across thumbnails, icons, and inverse containers.

## Conflict: The homepage semantic H1 tag is styled far smaller than H2, H3, and editorial body copy.

- Evidence: Measured h1 is 16px Inter Variable (24px line-height), whereas h2 is 40px Haas Grot Disp, h3 is 24px Haas Grot Disp, body is 32px, and measured fontSizes reach 48px (8.9%) and 64px (1%).
- Suggestion: Assign the H1 element to the main hero headline at 48px–64px in Haas Grot Disp and demote small 16px utility or banner text to paragraph or span elements.

## Conflict: German copy inconsistently switches between informal 'du' and formal 'Sie/Ihre' across core navigation and magazine content.

- Evidence: Homepage and product pages use 'du' ('KI für dein PMS', 'Deine Apartments. Unser Job. Dein Ertrag.'), while the navigation card uses 'Full-Service Lösung für Ihre Ferien-Immobilie' and several magazine posts use 'Ihres Portfolios' and 'Ihrer Airbnb-Unterkunft'.
- Suggestion: Standardize navigation promotional cards and editorial articles on informal 'du' to align with the flagship brand voice.

## Drift: Button styling and large card radii exhibit minor token leakage outside the primary system.

- Evidence: The top announcement banner is implemented as a button with 0px radius, Inter Variable 14px, and 10px 16px padding—unlike all other buttons (8px radius, Monument Grotesk Mono 14px, 0px 16px padding); large radii also split between 20px (57.6% weight) and 24px (3.4% weight).
- Suggestion: Separate announcement banners from button component styles and unify 24px cards onto the canonical 20px (--radius-card) radius.

## Intentional: Flat, shadow-free dark minimalism acts as an editorial frame for warm hospitality photography and bright white product UI.

- Evidence: 99.3% of background area is #161616 (82.1%) and #212121 (17.2%) with 92.1% #ffffff text and zero visible drop shadows (only transparent inset reset measured).
- Suggestion: Maintain the crisp shadow-free monochrome shell and continue letting natural-light photography, white UI cards, and sparse #ddf299 accents supply warmth and visual energy.
