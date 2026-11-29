# Brand audit

_Tavily · generated from https://tavily.com/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Drift: Near-duplicate warm ivory background tokens exist between --color-white and --color-background.

- Evidence: Color cluster pairs #fffcf6 (85.7% measured background area, 89.1% cluster weight, --color-white) with #fefcf5 (0% weight, --color-background).
- Suggestion: Point --color-background directly to #fffcf6 so all warm ivory canvases share a single canonical hex value.

## Drift: Dark surface backgrounds split across two perceptually indistinguishable charcoal hex values.

- Evidence: Measured dark background cluster contains both #1f1e1e (3.2% area) and #211f1e (1.1% area).
- Suggestion: Consolidate all dark surface fills onto #1f1e1e and remove #211f1e from stylesheets.

## Drift: System Arial leaks onto a primary hero action button instead of inheriting Suisse Intl.

- Evidence: The measured "Copy setup prompt" button renders with font "400 16px Arial" (0.2% total Arial text weight), while all other measured controls use Suisse Intl.
- Suggestion: Explicitly apply font-family: var(--font-suisse) to the "Copy setup prompt" button reset.

## Drift: Border radii drift slightly across pill controls, cards, and small UI elements.

- Evidence: Measured radii mix 999px (26.1%, --button-radius) with 100px (6.3%, search/extract/crawl/research tabs), 20px (44.1%) with 18px (1.8%), and 5px (5.4%) with 4px (4.5%).
- Suggestion: Standardize pill tabs to 999px, card radii to 20px, and small elements to 4px to match the 4px spacing grid.

## Conflict: Global CSS custom properties define high-saturation primary hues that contradict the restrained warm-ivory and sage-teal visual identity.

- Evidence: :root declares --color-primary-blue (#2677ff), --color-primary-red (#ff272d), --color-primary-yellow (#fdc211), --color-orange (#ff7300), and --color-pink (#f49eff), none of which appear in measured visible backgrounds or text.
- Suggestion: Namespace those saturated colors under chart or syntax-highlighting prefixes so designers and agents do not apply them to general UI surfaces.

## Intentional: Distinctive warm editorial-technical identity combining tactile beveled pill buttons, frosted glass, and natural photography.

- Evidence: 85.7% #fffcf6 canvas, soft-focus landscape hero fading into ivory, #fffcf666 frosted prompt widget (20px radius), layered inset-highlight button gradients, and balanced Suisse Intl (54.2%) / Suisse Intl Mono (45.6%) typography.
- Suggestion: Retain this calm, tactile daylight aesthetic as Tavily's core visual differentiator against dark-mode AI infrastructure brands.
