# ClickHouse: brand guideline

Version 1.2. Follow it for anything ClickHouse shows to the outside world.

## Core

- Claim: "Build. Observe. Secure. At any scale."
- Idea: Columnar speed made visible: a dark, engineering-grade workbench stripped to hairline structure, verifiable benchmarks, and high-voltage focal signals.
- Register: between command-line utility and industrial control room. It takes terse, evidence-first directness and typographic discipline from a command-line utility, and matte dark surfaces with unmistakable warning-yellow focal cues from an industrial control room.

- **Speed**: Sub-second OLAP throughput across massive datasets via columnar storage and vectorized execution. 150ms snap transitions, compressed 1.0 hero headline leading, and concrete benchmark numbers up front.
- **Precision**: Full hardware utilization and best-in-class compression with zero wasted compute or visual ornament. 1px #282828 hairline grids, 0px structural cell edges, and crisp 1.5px-2px monoline #ffffff icons.
- **Openness**: Open-source software that deploys anywhere—local files, self-hosted clusters, or managed cloud—without vendor lock-in. Live GitHub star count in the header, copyable CLI snippets, and transparent pricing floors alongside Cloud CTAs.
- **Scale**: Predictable real-time performance as agentic workloads, concurrent queries, and data volumes multiply. Towering #1f1f1c vertical column motifs, dense 6-column capability grids, and assertive imperative headlines.

- Vertical data columns packed side by side, expressed in the five-bar logo mark and the #1f1f1c hero backdrop.
- A high-voltage signal lamp cutting through a matte charcoal server room, embodied by #faff69 and #eef400 on #151515.
- A calibrated oscilloscope grid where 1px #282828 hairlines partition dense technical capabilities without chrome.
- A bare-metal SQL terminal that returns the answer before you finish the sentence.

Verdict: ClickHouse has a sharp, distinctive visual foundation: matte #151515 charcoal, luminous yellow focal accents, hairline-divided feature grids, columnar backdrop motifs, and unified 150ms motion immediately signal serious infrastructure. However, production implementation drifts in structural hygiene—eyebrows invert heading semantics (14px h2 smaller than 20px h3), button radii split between 4px and 8px with stray 2px and 6px values, and unused multi-hue ramps plus a leaked default blue variable and warm reddish shadow dilute palette discipline. Locking semantic type steps, unifying button radii

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Obsidian Charcoal `#151515` | Primary page canvas, top navigation backdrop, and high-contrast text inside yellow primary buttons. | #151515 |  | Never cover with translucent glass blurs or surface grain.; Never substitute pure black on standard web page canvases. |
| Warm Graphite `#1f1f1c` | Subtle tonal elevation for background columnar bar graphics, code surfaces, and elevated dark containers. |  | #1f1f1c | Never use for body text or readable labels.; Never stack drop shadows beneath Warm Graphite containers. |
| Hairline Slate `#282828` | Crisp 1px structural dividers for the top bar border, multi-column feature grids, and secondary containers. |  | #282828 | Never render thicker than 1px for standard layout hairlines.; Never use for paragraphs, eyebrows, or captions. |
| Pure White `#ffffff` | Primary foreground for display headlines, navigation items, feature titles, the monochrome logo lockup, and monoline icons. |  | #ffffff | Never place #ffffff text on #faff69 or #eef400 yellow fills.; Never surround white monoline icons with filled circular badges. |
| Silver Mist `#c0c0c0` | Secondary foreground for hero lead copy, feature descriptions, uppercase section eyebrows, and attribution captions. |  | #c0c0c0 | Never use for H1 display headlines or primary CTA labels.; Never place on light grounds where contrast fails accessibility. |
| ClickHouse Yellow `#faff69` | Primary CTA button fill and localized soft ambient glow behind dark section transitions. | #faff69 | #faff69 | Never pair with #ffffff text; always set button labels in #151515.; Never flood full page sections, navigation bars, or feature cards with yellow. |
| Volt Yellow `#eef400` | Selective high-saturation emphasis on closing words inside #ffffff display headlines over #151515. |  | #eef400 | Never set multi-line body paragraphs or UI descriptions in Volt Yellow.; Never place on light or white backgrounds. |

Ratio on a typical screen: Obsidian Charcoal (#151515) 65%, Warm Graphite (#1f1f1c) 16%, Pure White (#ffffff) 8%, Silver Mist (#c0c0c0) 5%, Hairline Slate (#282828) 3%, ClickHouse Yellow (#faff69) 2%, Volt Yellow (#eef400) 1%.
- Never: Unstyled third-party blues (such as leaked #007aff theme tokens) and unused purple, red, or blue utility scales.
- Never: Off-palette warm red or orange ambient shadows behind dark sections; glows must originate strictly from #faff69.
- Never: White (#ffffff) or Silver Mist (#c0c0c0) text over #faff69 or #eef400 surfaces.
- Never: Multi-stop gradients, frosted glassmorphism, surface grain noise, and elevated card drop shadows.
- Never: Decorative colored fills behind the monochrome #ffffff logo lockup or monoline feature icons.

## Type

- basier (heading): Tight geometric sans whose 600 weight gives large display claims mechanical weight and clean horizontal cadence.
- Inter (body): High-clarity neo-grotesque built for dense technical prose, navigation items, and small UI labels on dark screens.
- Inconsolata (mono): Crisp monospace that distinguishes SQL queries, curl install commands, and benchmark telemetry from marketing copy.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Display (H1) | 72px | 1 | 600 | Hero headlines in basier; maximum two tight lines, optionally closing with a #eef400 Volt Yellow emphasis phrase. |
| Section Heading (H2) | 36px | 1.25 | 600 | Primary section titles in basier; never downgraded to 14px uppercase kickers. |
| Feature Heading (H3) | 20px | 1.25 | 600 | Feature grid titles and sub-section headings in basier set directly below white monoline icons. |
| Body Lead | 18px | 1.375 | 400 | Hero lead paragraphs and core product explanations in Inter (#c0c0c0). |
| UI & Nav (Small) | 14px | 1.5 | 500 | Top navigation links, CTA button labels, and compact feature descriptions in Inter. |
| Section Eyebrow | 14px | 1.25 | 500 | Uppercase section kickers tracked at 0.35px in #c0c0c0 Inter rendered as <p> or <span>, never <h2>. |
| Caption & Telemetry | 12px | 1.33 | 400 | Attribution notes ('Powered by RunReveal', 'Powered by Langfuse') in Inter and compact CLI/SQL annotations in Inconsolata. |

- Two-tone display emphasis: highlight the final 2-3 words of a #ffffff H1 in #eef400 Volt Yellow ('Build. Observe. Secure. At any scale.').
- Period-clipped verb stacks: separate single-word imperative actions with periods to create staccato technical rhythm.
- Tracked uppercase eyebrow: 14px Inter in #c0c0c0 with 0.35px letter-spacing centered above hairline-divided feature grids.
- Monospace proof blocks: single-line curl installers and SQL snippets in Inconsolata framed on #1f1f1c with 1px #282828 borders.
- Never: Never invert heading hierarchy by rendering <h2> smaller than <h3>; reserve <h2> strictly for 36px titles.
- Never: Never introduce off-scale sizes such as 17.5px; snap all copy strictly to the 12, 14, 18, 20, 36, or 72px scale.
- Never: Never set multi-line body copy in #eef400, #faff69, or all-caps.
- Never: Never mix heading weights; lock all basier display and section headings to weight 600.

## Form

- Grid: 4px base spacing unit (4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 72, 96px scale) structuring full-width multi-column grids partitioned by 1px #282828 hairlines.
- Radii: Feature grid cells and hairline-framed cards 0px, Primary, secondary, and navigation buttons 4px, Dropdown menus, panel controls, and UI containers 8px, Large showcase containers and dialogs 16px, Status pills and compact tags 9999px
- Shadow: No drop shadows on cards, buttons, or navigation chrome; depth appears only as a localized, soft-blurred #faff69 ambient glow behind dark #151515 section transitions.
- Focus: 2px solid #faff69 outline with 2px offset on #151515 and #1f1f1c surfaces (2px solid #151515 outline on #faff69 fills), transitioning in 150ms.
- Keep the top navigation bar fixed at 72px height on #151515 with a 1px #282828 bottom border, #ffffff logo lockup at left, and a single #faff69 CTA at right.
- Partition multi-column feature grids with 1px #282828 vertical and horizontal hairlines at 0px corners instead of floating shadowed cards.
- Standardize all interactive button primitives to 4px radius (10px 16px or 12px 24px padding) and purge stray 2px and 6px corner radii.
- Place 1.5px-2px stroke #ffffff monoline icons directly on the dark grid above H3 titles, and anchor hero backdrops with subtle #1f1f1c vertical bars instead of stock photography.

## Motion

- standard `cubic-bezier(0.4, 0, 0.2, 1)`: Default curve for all button hovers, link states, focus rings, and UI transitions.
- fade `ease`: Subtle opacity and vertical fade-up entrances when major sections enter the viewport.
- pulse `cubic-bezier(0.4, 0, 0.6, 1)`: Subtle status indicators and active telemetry loaders in documentation or cloud UI.
- fast 150 ms: Default interactive hover, active, and focus state transitions.
- medium 300 ms: Dropdown menus, tab switches, and compact panel expansions.
- slow 500 ms: Maximum duration, reserved solely for section fade-up reveals.
- Snap all interactive hover and focus states at 150ms on cubic-bezier(0.4, 0, 0.2, 1) to echo sub-second query execution.
- Never exceed 500ms and eliminate off-scale durations such as 400ms by snapping them to 300ms or 500ms.
- Keep structural 1px hairline grids, the 72px header, and #1f1f1c vertical background bars rock-solid—no floating, bouncing, or parallax drift.
- Honor prefers-reduced-motion by removing vertical travel and switching section reveals to instant opacity transitions.

## Voice

A principal database engineer who speaks peer-to-peer in benchmarks, SQL, and architectural facts before you finish the question.

- Website & Product Pages: Direct second-person imperative ('you', 'Build. Observe. Secure.') focused on workload outcomes.
- Docs & CLI: Terse second-person commands paired immediately with copyable SQL or curl snippets.
- Pricing & Conversion: Transparent, zero-friction specifics stating exact credits, trial days, and monthly minimums.
- Open display headlines with strong action verbs and emphasize real-time scale in clipped, parallel phrasing.
- Substantiate performance claims with concrete figures or architectural mechanisms (e.g., at least 100x faster on OLAP queries, vectorized execution, compression ratios).
- Favor scannable structures—use 3 concise bullets of max 7 words each, schematic diagrams, or CLI snippets instead of long paragraphs.
- Use exact engineering vocabulary (OLAP, OLTP, SQL, Parquet, SREs) without simplifying into vague marketing prose.
- Present open-source and self-hosted installation options alongside ClickHouse Cloud CTAs, and never hide pricing floors behind sales friction.
- Never say: synergy, digital transformation, disruptive, paradigm shift, best-of-breed, turnkey, revolutionary, world-class

- Hero headline: "Build. Observe. Secure. At any scale."
- Agentic era positioning: "More agents mean more data, more queries, and more demanding workloads."
- Deployment flexibility: "Unlike traditional closed-source databases, ClickHouse runs in every environment, whether it’s on your machine or in the cloud."
- Pricing and trial callout: "Start with a 30-day free trial and $300 in credits, or deploy managed ClickHouse Cloud starting at $50/month."
- Error message: "Query exceeded memory limit (10.00 GiB). Narrow the partition filter, add a LIMIT clause, or raise max_memory_usage."
- Empty state: "No tables in this database yet. Run CREATE TABLE or ingest Parquet directly from clickhouse-client."

## Not us

- Not a soft pastel SaaS UI—no rounded floating cards, blurred drop shadows, frosted glass, or gradient meshes.
- Not corporate stock-photo tech—no smiling office photography, abstract 3D renders, or glossy isometric illustrations.
- Not sales-gated enterprise vaporware—no unsupported superlatives, hidden pricing floors, or paywalls in front of open-source installs.
- Not a multi-color dashboard palette—#faff69 and #eef400 are the sole chromatic accents against matte charcoal.
- Not playful or chatty—even with a fast, zero-fluff mascot (Col), copy never trades infrastructure credibility for slang or puns.
