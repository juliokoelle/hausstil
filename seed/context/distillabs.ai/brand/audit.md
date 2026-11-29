# Brand audit

_distil labs · generated from https://distillabs.ai/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Intentional: The dark neutral cluster (#10131b, #1c1f26, #282b32) is an intentional three-tier dark-mode elevation system rather than accidental duplication.

- Evidence: Measured color cluster #1c1f26 (0.791), #282b32 (0.143), and #10131b (0.009) maps one-to-one to CSS tokens --surface, --grid, and --bg.
- Suggestion: Keep all three tokens documented strictly by structural role (canvas, surface, hairline border) so engineers do not interchange them.

## Drift: Secondary gray text and un-tokenized utility shades introduce minor palette sprawl outside the core neutral scale.

- Evidence: Text splits across #d4d4d4 (0.106, --ink-soft) and #a3a3a3 (0.057, --ink-muted), alongside translucent #ffffff1f (0.008) and unused Tailwind defaults --color-green-300 / --color-green-900.
- Suggestion: Standardize secondary copy onto #a3a3a3 (--ink-muted) where contrast allows, name translucent surface overlays explicitly, and remove unused default Tailwind green tokens.

## Drift: Body and UI typography fragments into nine closely spaced sizes between 12px and 21px.

- Evidence: Measured fontSizes include 12px (0.031), 14px (0.034), 15px (0.092), 16px (0.254), 17px (0.14), 18px (0.139), 19px (0.013), 20px (0.152), and 21px (0.034), with CTAs alternating between 16px and 17px.
- Suggestion: Consolidate body and control sizes to four canonical steps (12px caption, 14px small, 16px UI/body, 21px lead) and eliminate 1px increments.

## Conflict: Live transition rules diverge from the stylesheet's declared motion tokens.

- Evidence: CSS declares --default-transition-timing-function: cubic-bezier(.4, 0, .2, 1) and 0.15s, but measured elements mostly run generic ease (0.8) across six durations (0.15s, 0.2s, 0.35s, 0.45s, 0.6s, 1.6s) plus a single cubic-bezier(0.6, 0.1, 0.2, 1) (0.025).
- Suggestion: Unify micro-interactions on the declared cubic-bezier(0.4, 0, 0.2, 1) curve at 150ms–200ms and trim ad-hoc durations above 450ms unless tied to continuous orbital animations.

## Drift: Custom card corner radius competes with a near-duplicate Tailwind radius variable.

- Evidence: Primary --radius is 14px (measured weight 0.469), while Tailwind's --radius-xl is also present at 0.75rem (12px).
- Suggestion: Align --radius-xl to 14px (0.875rem) so all rectangular cards and panels share one exact corner curvature.
