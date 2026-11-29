# Brand audit

_The Delta · generated from https://thedelta.io/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Drift: Near-duplicate dark navy #1a1830 drifts by a single RGB blue unit from primary #1a182f.

- Evidence: Color cluster pairs #1a182f (0.262 background, 0.023 border, plus #1a182fb8/#1a182f4d/#1a182f99) with #1a1830 (0.171 text, #1a1830bd background, #1a183026/#1a18301a borders)—rgb(26, 24, 47) vs rgb(26, 24, 48).
- Suggestion: Consolidate all #1a1830 fills, text colors, borders, and alpha overlays onto the single canonical #1a182f token.

## Drift: One magenta CTA glow shadow drifts in hue toward rose-pink instead of matching #e600cf.

- Evidence: Measured shadows mix rgba(230, 0, 207, 0.2) (exact #e600cf) with rgba(230, 25, 154, 0.45) (#e6199a), despite --accent-primary and --accent-glow both sharing hue 306.
- Suggestion: Replace rgba(230, 25, 154, 0.45) with an alpha variant of #e600cf (e.g., rgba(230, 0, 207, 0.35)) so all accent glows share one hue.

## Drift: Body and UI font sizes span every single 1px step from 11px to 20px, and semantic h2 is styled smaller than h3.

- Evidence: Measured fontSizes include 11px, 12px, 13px, 14px, 15px, 16px, 17px, 18px, 19px, and 20px; measured h2 is 16px/600 while h3 is 20px/500 despite 48px and 34px display sizes existing on the page.
- Suggestion: Collapse body/UI sizes to a tight scale (12px, 14px, 16px, 18px, 20px) and align semantic h2 tags to 34px–48px above 20px h3 subheadings.

## Conflict: Root CSS variable --radius: 0rem directly contradicts the rounded pill and card language used across the live site.

- Evidence: cssVariables declares --radius: 0rem, whereas 100% of measured element radii are rounded: 9999px (0.542), 20px (0.349), and 4px (0.108).
- Suggestion: Update --radius to 1.25rem (20px) and add explicit --radius-sm (4px) and --radius-pill (9999px) tokens to match rendered components.

## Drift: Dark-surface white text fragments across six closely spaced alpha values while --font-mono goes unused.

- Evidence: Measured text colors include #ffffff, #ffffffcc, #ffffffb3, #ffffffa6, #ffffff99, and #ffffff80; --font-mono (JetBrains Mono) is declared in :root while DM Sans accounts for 100% (weight 1) of rendered text.
- Suggestion: Standardize white text opacity on dark surfaces to three levels (100%, 70% #ffffffb3, 50% #ffffff80), and either deploy JetBrains Mono deliberately for numeric indices (01, 02) or remove the unused token.

## Intentional: Disciplined alternating dark-navy/alabaster rhythm with strictly rationed Electric Magenta and an accessible light-surface magenta text variant.

- Evidence: #1a182f (0.262) and #211e38 (0.135) balance #f7f7fa (0.246) and #ffffff (0.183), while #e600cf stays at 0.002 background / 0.017 text and #a5008d (0.018 text) provides higher contrast on light surfaces.
- Suggestion: Preserve this <2% accent budget and dual-magenta accessibility split across all future pages and marketing assets.
