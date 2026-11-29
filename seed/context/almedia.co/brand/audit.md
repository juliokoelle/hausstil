# Brand audit

_Almedia · generated from https://almedia.co/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Drift: A near-duplicate dark navy (#0d2a4c) appears alongside the canonical brand navy (#0c2a4b).

- Evidence: Color cluster shows #0c2a4b (weight 0.934, --brand-opaque--navy-500) and #0d2a4c (background weight 0.018), separated by only 1 RGB step.
- Suggestion: Replace all #0d2a4c declarations with --brand-opaque--navy-500 (#0c2a4b).

## Drift: An untokenized warm off-white text color (#efede7) drifts from the defined beige-50 token (#f0efe9).

- Evidence: Color cluster groups #ffffff (1.272), #efede7 (text weight 0.048), and #f0efe9 (text weight 0.006, --brand-opaque--beige-50); #efede7 is absent from CSS variables.
- Suggestion: Consolidate #efede7 instances onto --brand-opaque--beige-50 (#f0efe9) or #ffffff.

## Conflict: Rendered desktop heading sizes diverge from the site's CSS typography variables and introduce ad-hoc sizes.

- Evidence: CSS defines --typography--h2: 2.375rem (38px) and --typography--h3: 2rem (32px), whereas computed headings render at h2: 50px and h3: 38px, plus an untokenized 56px size (weight 0.024).
- Suggestion: Synchronize CSS custom properties with the live desktop hierarchy (72px / 50px / 38px) and replace 56px overrides with the standard h2 token.

## Drift: Production CSS retains deleted legacy variable definitions and mixes Freecash neon green with system-success green.

- Evidence: CSS exposes deleted Webflow tokens (--navy-300<deleted...>: #19224c, --orange-300<deleted...>: #657cff, --bg-blue-100<deleted...>: #dee3ff) and --system--success (#00bc70) alongside measured #01d676.
- Suggestion: Purge deleted variable artifacts and formally scope #01d676 to Freecash product sub-brand accents while keeping #00bc70 for Almedia UI success states.

## Conflict: The /about page serves outdated company metrics and legacy Framer assets that contradict the homepage.

- Evidence: Homepage cites '95M+ Users', '$500M Paid out', and '170+ people', whereas /about lists '12M+ Users', '$91M+ Paid Out to Users', '70+ Current Team', duplicated CTA blocks, and framerusercontent.com imagery.
- Suggestion: Migrate /about onto the current Webflow design system and standardize company-wide proof metrics across every route.

## Intentional: Full-pill framing paired with oversized 48px container corners defines a crisp, cohesive geometric language.

- Evidence: Measured radii are dominated by 1440px (weight 0.706) and 100% (weight 0.275), matching --border--radius-full: 100vw on the navbar and primary CTA buttons (padding: 14px 32px).
- Suggestion: Preserve full-pill geometry for navigation and buttons while adding a --border--radius-48 token if 48px (weight 0.02) large feature cards remain intentional.
