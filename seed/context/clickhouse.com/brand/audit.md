# Brand audit

_ClickHouse · generated from https://clickhouse.com/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Intentional: Disciplined dark-first palette built on CSS Color 4 lab() custom properties with warm-tinted charcoal surfaces and luminous yellow focal accents.

- Evidence: CSS variables define --color-neutral-900 (lab(6.77% 0 0), #151515), --color-neutral-750 (lab(11.67% -0.58 2.21), #1f1f1c), --color-primary-300 (lab(97.55% -15.34 68.85), #faff69), and --color-primary-400 (lab(93.40% -17.69 90.03), #eef400).
- Suggestion: Keep the CSS custom property tokens as the canonical palette and ensure design-system tooling and automated contrast checks parse CSS Color 4 lab() definitions cleanly.

## Drift: Heading hierarchy inversion where an uppercase eyebrow uses h2 at 14px (smaller than h3 at 20px), accompanied by an off-scale 17.5px font size.

- Evidence: Measured h2 renders at 14px (lineHeight: 17.5px, letterSpacing: 0.35px) for 'SEE WHAT YOU CAN BUILD WITH CLICKHOUSE' while h3 renders at 20px (lineHeight: 25px); fontSizes also records a 17.5px outlier (0.003 weight) next to 18px (0.05).
- Suggestion: Use a semantic <p> or <span> with an eyebrow class for 14px tracked section kickers, reserve h2 for 36px major section titles, and snap the 17.5px outlier to 18px.

## Drift: Split button corner radii between 4px CTA buttons and 8px navigation/utility buttons, plus stray 2px and 6px radius values.

- Evidence: Measured buttons use radius 4px for 'Start free cloud trial' and 'Get started' versus 8px for 'Products', 'Solutions', 'Resources', and 'Copy logo as SVG'; overall radii include 8px (0.662), 4px (0.186), 6px (0.014), and 2px (0.014).
- Suggestion: Standardize all button primitives to 4px (--radius-sm), reserve 8px (--radius-lg) for menus and cards, and eliminate the 2px and 6px one-off radii.

## Drift: Unstyled third-party blue theme token, unused multi-hue Tailwind color scales, and an off-palette warm reddish ambient shadow appear in the live CSS.

- Evidence: CSS variables expose --swiper-theme-color: #007aff alongside --color-purple-800, --color-red-500, and --color-blue-400, while measured shadows include oklch(0.7267 0.1689 22.18 / 0.07) 0px 0px 800px 480px (0.222 weight).
- Suggestion: Override --swiper-theme-color with #faff69 (--color-primary-300), prune unused hue ramps from production CSS, and align ambient shadow glows to the primary yellow ramp.

## Intentional: Highly unified motion system dominated by a single standard easing curve and fast 150ms interaction timing.

- Evidence: Measured motion shows cubic-bezier(0.4, 0, 0.2, 1) at 96.5% weight and 0.15s duration at 84.2% weight (with 0.3s at 12.3% and 0.5s at 2.2%).
- Suggestion: Codify 150ms + cubic-bezier(0.4, 0, 0.2, 1) as the default interactive token and consolidate the rare 0.4s (0.009 weight) duration into 0.3s or 0.5s.
