# Brand audit

_Qlykr · generated from https://qlykr.com/ on 2026-11-29 · brand v1.2_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Intentional: The two blues are one color in two steps, not drift.

- Evidence: Clustered as #2630e0 (0.298) and #1f28cc (0.287); defined as --blau and --blau-tief in the CSS.
- Suggestion: Keep both and reserve #1f28cc for filled bands and pressed states.

## Drift: One link still shows the browser's default blue.

- Evidence: Text color #0000ee (0.004) next to the brand's #2630e0 links.
- Suggestion: Style every link #2630e0 on light grounds and #f8f9ff on blue.

## Conflict: CSS variable names contradict their values, so an agent can pick the wrong blue.

- Evidence: --akzent-hell holds #1f28cc, the same deep blue as --blau-tief, while --akzent holds the white #f8f9ff.
- Suggestion: Name colors by what they are (--blau, --blau-tief, --weiss) and drop the akzent aliases.

## Drift: Two default radii compete.

- Evidence: 6px (0.433) and 8px (0.417) are about equally common; --radius is 6px while buttons use --r-m 8px.
- Suggestion: Keep 8px for buttons and 6px for inputs and tabs, and write that down.

## Intentional: Three families with clear jobs.

- Evidence: Geist 0.904 of text, ui-monospace 0.062, Chakra Petch 0.034 on h1 to h3 only.
- Suggestion: Keep Chakra Petch for headlines and never stretch it into body text.

## Conflict: The home page and the subpages use two color systems.

- Evidence: /agency and /credits load hell.css: text #10122e with 64% grey for secondary text, deep blue #1c24bd and error red #c3263b. The home page sets #2630e0 on #f8f9ff with error #ffd6db.
- Suggestion: Choose one system: Signal Blue text everywhere, or an ink #10122e for long text on every page, and one error color.
