# Qontext: brand guideline

Version 1.11. Follow it for anything Qontext shows to the outside world.

## Core

- Claim: "The self-maintaining context repository – a brain for the AI-native company"
- Idea: Company context is governed, version-controlled infrastructure—kept independent of models and silos so parallel AI agents read and update one verified source of truth without silent drift.
- Register: between quiet editorial print and systems engineering documentation. It takes generous light whitespace, compact typographic scale, and painterly calm from quiet editorial print, paired with exact file paths, failure-mode clarity, and zero-ornament utility from systems engineering documentation.

- **Governance**: Operational knowledge moves at agent speed while protected policies require explicit human approval before merge. Lock icons on protected Markdown files in product previews, explicit concurrency rules, and plain-spoken ISO 27001 and GDPR guarantees.
- **Independence**: Company knowledge belongs to the organization, decoupled from specific AI models and vertical SaaS silos. Human- and agent-readable Markdown file trees and vendor-neutral architectural language.
- **Restraint**: Infrastructure earns trust by staying quiet, legible, and free of theatrics. A monochrome light-mode palette, 24px maximum headlines in single-family Inter, and 140ms ease-out interactions.
- **Precision**: Every claim ties to an operational artifact, failure mode, or measured outcome. Concrete file paths like pricing-and-packaging.md, sub-second retrieval figures, and declarative sentences without hype.

- The rotated rounded-square mark with a single open channel reads as a closed loop with one governed junction, routing every query through a verified entry point.
- A clean Markdown repository tree where operational folders update freely and security policies sit behind locks.
- A crisp white workspace window floating over a still, desaturated alpine landscape—durable, calm ground beneath active operational work.
- Version control for company knowledge: structured diffs, concurrency boundaries, and review gates before facts reach production agents.

Verdict: The identity's greatest strength is its anti-hype discipline: 24px single-family Inter headlines, monochrome light surfaces, and crisp product windows over muted classical landscapes cut cleanly against dark-mode AI clichés. However, implementation shows token drift—near-duplicate #f5f5f5 backgrounds, unstyled #0000ee links, scattered 5px and 50px radii, and compressed 1.14 line-height on 14px copy—that weakens its engineered precision. Because h1 and h2 share a 24px size, enforcing weight, contrast, and vertical spacing strictly is mandatory to keep page hierarchy intact.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Alabaster Canvas `#fafafa` | Serves as the dominant light neutral page background across marketing sections. | #fafafa |  | Never introduce near-duplicate grays like #f5f5f5 next to it.; Never set #a4a7ae body text directly on it. |
| Pure Paper `#ffffff` | Provides elevated surfaces for hero backdrops, product UI windows, and cards, plus inverted label ink on primary CTAs. | #ffffff | #ffffff | Never apply glass blur or translucent overlays over it.; Never blur its boundary with #fafafa by adding mid-gray gradients. |
| Obsidian Slate `#1f232b` | Anchors primary CTA button fills, dark section headings, and high-emphasis UI ink. | #1f232b |  | Never use as a full-page dark-mode canvas.; Never pair with dark or muted text; always invert CTA labels to #ffffff. |
| Ink Black `#000000` | Renders the geometric brand mark, wordmark, and primary hero headline at peak contrast. | #000000 |  | Never place on dark backgrounds without switching to an approved light ground.; Never use for long body paragraphs where #717680 or #1f232b belongs. |
| Steel Gray `#717680` | Carries body paragraphs, top-level navigation links, and secondary UI labels. | #717680 |  | Never use as a CTA button fill.; Never use for the primary line of a hero headline. |
| Mist Silver `#a4a7ae` | Softens paired hero sub-headlines, secondary metadata, and subtle UI placeholders. | #a4a7ae |  | Never use for body paragraphs or actionable navigation links.; Never place on dark fills. |
| Cobalt Signal `#412bcf` | Marks isolated highlighted text links, active focus rings, and rare chromatic labels under 2% of text area. | #412bcf |  | Never use as a primary CTA button fill or large section background.; Never exceed 2% of visible screen text. |

Ratio on a typical screen: Alabaster Canvas (#fafafa) 58%, Pure Paper (#ffffff) 28%, Obsidian Slate (#1f232b) and Ink Black (#000000) 7%, Steel Gray (#717680) and Mist Silver (#a4a7ae) 6%, Cobalt Signal (#412bcf) 1%.
- Never: Unstyled browser-default link blue (#0000ee) on any anchor or visited state.
- Never: Near-duplicate light neutrals such as #f5f5f5 that drift from #fafafa and muddy card separation.
- Never: Dark-mode page backgrounds or inverted marketing sections.
- Never: Neon, purple-cyan, or multi-stop AI gradients anywhere in UI or imagery.
- Never: Chromatic fills or badges using #412bcf as a large surface color.

## Type

- Inter (heading): Provides crisp, engineered neutrality at a restrained 24px scale with tight -0.02em tracking and zero display theatrics.
- Inter (body): Maintains a single unified typographic system across marketing copy, navigation, and dense Markdown UI previews.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| H1 / Hero | 24px | 1.33 | 500 | Primary hero and page titles in #000000 or #1f232b with -0.48px letter-spacing. |
| H2 / Section | 24px | 1.33 | 400 | Section headings in #1f232b and paired hero continuation lines in #a4a7ae with -0.48px letter-spacing. |
| H3 / Subhead | 16px | 1.5 | 400 | Feature subheadings, card titles, and document sub-sections with -0.32px letter-spacing. |
| Body | 16px | 1.5 | 400 | Canonical marketing paragraphs and readable Markdown body copy in #717680 or #1f232b at 0px tracking. |
| Small / UI | 14px | 1.43 | 400 | Navigation links, CTA labels, sidebar trees, and table rows (raised from 1.14 to 20px line-height for legibility). |
| Caption / Meta | 12px | 1.33 | 400 | File path breadcrumbs, timestamps, status pills, and table metadata in #717680 or #a4a7ae. |

- Two-tone hero statement: pair a 24px weight-500 #000000 lead line directly above a 24px weight-400 #a4a7ae en-dash continuation line with zero intervening gap.
- Apply -0.02em negative tracking strictly to headings (-0.48px at 24px, -0.32px at 16px h3) and reset to 0px for body, UI, and caption copy.
- Render operational paths and filenames (e.g., /sales-process, soc-2-controls.md) cleanly in Inter without loud background pills or decorative syntax colors.
- Never: Never introduce a secondary typeface—no editorial serifs, display sans-serifs, or decorative monospace headlines.
- Never: Never exceed 24px on marketing headlines; establish hierarchy through weight (500 vs 400), color contrast (#000000 vs #a4a7ae), and 48px–96px whitespace.
- Never: Never ship 14px paragraphs at the legacy 1.14 (16px) line-height; keep 14px UI copy at 20px (1.43) and 16px body at 24px (1.5).
- Never: Never use font weights above 500 on marketing headings or all-caps eyebrow labels.

## Form

- Grid: Built on a 4px base unit (4, 8, 12, 16, 24, 32, 48, 64, 96) with left-aligned editorial blocks above centered wide product frames separated by 48px to 96px vertical rhythm.
- Radii: Buttons, inputs, cards, UI windows, and landscape frames 8px, Oversized showcase containers (rare) 32px, Compact tags and status pills 100px
- Shadow: Use only two shadows: the measured tactile inset bevel on #1f232b primary CTAs (rgba(255, 255, 255, 0.15) 0px 1.8px 1px 0px inset, rgba(0, 0, 0, 0.25) 0px -2px 1px 0.5px inset, rgba(65, 70, 81, 0.1) 0px 1px 2px 0px) and the deep soft elevat
- Focus: Apply a 2px solid #412bcf outline with 2px offset on all focus-visible links, buttons, and controls, overriding default browser focus rings and #0000ee link colors.
- Pin the #000000 Qontext icon and wordmark top-left on a #ffffff or #fafafa header with generous clear space and no surrounding container, center navigation links in #717680, and place Sign in plus the #1f232b CTA top-right.
- Left-align hero copy and the primary CTA directly above a centered, full-width product showcase separated by 48px to 96px of open whitespace.
- Normalize all 5px corner outliers to 8px and merge 50px and 100px pills into a single 100px pill radius.
- Display crisp light-mode product UI mockups filled with real operational Markdown files over desaturated classical landscape backdrops—never abstract wireframes or placeholder text.

## Motion

- default `ease-out`: All hover, focus, dropdown disclosure, and UI state transitions.
- fast 140 ms: Immediate, distraction-free transitions across buttons, navigation links, dropdowns, and focus indicators.
- Keep every transition crisp at 140ms ease-out so interactions settle immediately with an engineered feel.
- Animate only direct user-triggered states (hover, focus, dropdown open/close, active selection).
- Never use spring physics, bounce overshoot, parallax scroll effects, or slow entrance animations on headlines or product windows.

## Voice

A pragmatic Berlin staff infrastructure engineer explaining system architecture to a technical peer—direct, understated, and anchored in real failure modes.

- Website: Direct second person ('your context', 'your agents') paired with calm third-person industry diagnostics.
- Product UI and documentation: Concise imperative and operational phrasing tied directly to folder paths, policies, and review actions.
- Enterprise and security briefs: Peer-level architectural English emphasizing governance controls, measured latency, and European compliance.
- Position company context as core infrastructure rather than a chatbot feature, prompt wrapper, or vertical AI silo.
- Pair concrete failure modes (lost updates, unchecked policy edits, context fragmentation, the FDE tax) directly with Qontext's engineering mechanism.
- Ground claims in verifiable artifacts and metrics—folder paths (/customers, /sales-process), Markdown files, <1s retrieval, 75% faster agent builds, ISO 27001, and GDPR.
- Write short, declarative sentences with zero exclamation points and zero AI hype.
- State vendor independence, permission-aware governance, and EU data residency plainly as core architecture rather than legal afterthoughts.
- Never say: revolutionary, magic, supercharge, disruptive, AGI, superintelligence, silver bullet, fully autonomous workforce, zero-touch

- Category positioning: "As work becomes AI-native, context stops being a documentation problem and turns into core infrastructure."
- Failure-mode explanation: "Code has tests that catch a bad change after the merge. Company context has no such tests, so a wrong fact spreads quietly to every agent that reads it."
- Governance workflow: "The result: /customers changes at agent speed. /sales-process changes only after a person agrees."
- Blocked edit error message: "Merge blocked on /ops/information-security-policy.md. Protected policy files require human approval before changes apply."
- Empty repository state: "No sources connected yet. Link a workspace or import Markdown files to establish one governed source of truth."
- Enterprise compliance summary: "ISO 27001 certified, GDPR-compliant, and engineered in Germany—with source traceability, granular access controls, and optional on-premise hosting."

## Not us

- Not a dark-mode sci-fi AI aesthetic—never uses neon gradients, glowing neural networks, or floating 3D illustrations.
- Not loud, oversized SaaS marketing—never shouts with 64px display headlines, extra-bold weights, or exclamation-heavy copy.
- Not another verticalized AI silo or model-locked wrapper—explicitly an independent, shared context layer.
- Not glassmorphic or ornamental—zero glass blur, zero grain textures, and zero slow scroll-triggered animations.
- Not vague abstraction—never uses placeholder wireframes or AI buzzwords when a real Markdown file, folder path, or latency metric explains the product.
