# Rules

_Google DeepMind · generated from https://deepmind.google/ on 2026-11-28 · brand v1.0_

Each rule is one checkable instruction. Source shows where it came from: extracted from the site, chosen by a person, or corrected after a mistake.

| # | Area | Rule | Source | Confidence |
|---|---|---|---|---|
| 1 | color | Use #ffffff for primary light page canvases, #f8f9fc (--theme-tonal-tonal) for secondary tonal surfaces, #121317 for primary headings and ink, and #45474d for supporting body text. | extracted | 0.95 |
| 2 | color | Style primary CTAs as #121317 pills with #ffffff text, secondary outlined pills with transparent or #ffffff fill and a 1px rgba(33, 34, 38, 0.12) ring, and utility pills over hero art with translucent rgba(255, 255, 255, 0.18) frosted glass. | extracted | 0.95 |
| 3 | color | Reserve #3186ff (--ai-brand-blue), #2daeb8 (--ai-brand-cyan), and brand gradients for atmospheric hero canvases, Gemini model callouts, and data visualizations rather than standard UI controls or long-form copy. | extracted | 0.9 |
| 4 | typography | Render all headings, UI controls, and body copy exclusively in Google Sans Flex (fallback Arial, Helvetica, sans-serif), using weight 500 for headings/navigation and variable weight 450 for body text and pill CTAs. | extracted | 0.95 |
| 5 | typography | Set hero display headlines to 98px with 0.98 line-height and -0.027em letter-spacing, while maintaining a 1.45 line-height across 17.5px (--font-base) body copy and 14.5px UI text. | extracted | 0.95 |
| 6 | layout | Use 9999px full-pill radius for every button and navigation trigger, 24px (--shape-corner-lg) for large feature cards, 16px for medium containers, and 4px for small controls within a 1440px max-width grid. | extracted | 0.9 |
| 7 | layout | Separate surfaces and outlined controls with zero-blur 1px hairline rings (0 0 0 1px rgba(33, 34, 38, 0.12) on light, rgba(230, 234, 240, 0.12) on dark) rather than blurred drop shadows. | extracted | 0.95 |
| 8 | layout | Apply button padding of 12px 24px for primary 17.5px CTAs and 8px 16px for 14.5px header navigation and utility pills inside a 64px-tall header (--header-height). | extracted | 0.95 |
| 9 | motion | Limit interactive UI hover and state transitions to 150ms–200ms with CSS ease timing (300ms maximum for larger container transitions) and avoid elastic overshoot. | extracted | 0.9 |
| 10 | logo | Position the 25px-tall Google DeepMind lockup top-left in the 64px header, selecting the dark lockup on light or luminous blue surfaces and the light lockup on dark sections. | extracted | 0.92 |
| 11 | imagery | Design hero visuals as bright, airy blue-to-white atmospheric fields with soft optical depth that transition seamlessly into white below, and crop editorial cards to 3:2 or 4:3 ratios. | extracted | 0.85 |
| 12 | voice | Write all headlines in sentence case without trailing punctuation, restrict CTAs to 1–3 words, and balance frontier capability statements with concrete scientific and safety framing. | extracted | 0.92 |
| 13 | voice | Lead with strong action verbs and emphasize large-scale outcomes; omit hedging qualifiers while keeping headline at 7 words or fewer. | chosen | 1 |
| 14 | layout | Render 0 bullet points, 1 headline (max 7 words), 1 subheadline (max 12 words), and apply at least 32px internal card padding. | chosen | 1 |
| 15 | layout | Set card border-radius to 24px and CTA button border-radius to 9999px. | chosen | 1 |
| 16 | color | Set the full card background to brand color #1A73E8 with #FFFFFF headline and body text, and style the CTA button with #FFFFFF fill and #1A73E8 text. | chosen | 1 |
