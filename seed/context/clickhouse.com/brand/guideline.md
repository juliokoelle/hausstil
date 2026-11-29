# ClickHouse: brand guideline

Version 1.1. Follow it for anything ClickHouse shows to the outside world.

## Core

- Claim: "Build. Observe. Secure. At any scale."
- Idea: ClickHouse strips analytical infrastructure down to raw columnar speed, giving engineers one open-source SQL engine from laptop to multi-cloud at any scale.
- Register: between austere command-line utility and high-voltage telemetry instrument. It takes monochrome legibility and zero-fluff directness from the terminal, then adds high-contrast yellow signal accents and tight display typography from precision hardware.

- **Speed**: Delivering at least 100x faster OLAP query execution through vectorized processing and full hardware utilization. Snappy 150ms UI transitions, tight 1.0 hero leading, and verifiable latency benchmarks placed above the fold.
- **Efficiency**: Maximizing compression ratios to cut storage footprints and cloud bills without sacrificing real-time responsiveness. Matte dark surfaces divided by 1px hairlines with zero decorative chrome, paired with transparent $50/month pricing floors.
- **Openness**: Running the same open-source engine across local machines, self-hosted clusters, and managed cloud environments. Live GitHub star counts in the top bar, one-line CLI installs alongside Cloud trial CTAs, and plain SQL examples.
- **Precision**: Communicating analytical, observability, security, and AI workloads with engineering exactitude rather than marketing fluff. Columnar vertical-bar geometry, 1.5px to 2px monoline icons, and monospace CLI blocks in Inconsolata.

- The five vertical bars of the logo mark map directly to column-oriented data blocks stored side by side on disk.
- Low-contrast #1f1f1c vertical bars rising across the #151515 hero canvas echo compressed datasets standing ready for parallel reads.
- Sharp 1px #282828 grid hairlines partition capabilities like cleanly indexed database tables with zero wasted space.
- Localized #faff69 light breaking across obsidian charcoal mirrors a real-time query pulling an exact slice from petabytes of cold storage.

Verdict: The matte obsidian canvas, tonal columnar backdrop bars, unified 150ms motion system, and disciplined yellow focal accents create a sharp, unmistakable engineering identity. Production CSS currently drifts from that discipline through a semantic heading inversion (14px uppercase eyebrows tagged as h2), split 4px and 8px button radii with stray 2px and 6px outliers, and leaked third-party color tokens alongside a warm reddish ambient glow. Locking buttons to 4px, restoring semantic h2 sizing to 36px, and pruning off-palette variables will align implementation with the system.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| ClickHouse Yellow `#faff69` | Fills primary conversion CTAs and generates soft ambient glow halos behind dark section transitions. | #faff69 | #faff69 | Never use for body text on light or dark backgrounds; Never pair with #ffffff button labels; Never flood full-bleed page canvases or card containers |
| Volt Yellow `#eef400` | Highlights a single strategic phrase of one to three words inside dark-mode display headlines. |  | #eef400 | Never set multi-line body copy or UI controls in Volt Yellow; Never place on light grounds where luminance contrast fails; Never substitute for #faff69 on CTA button fills |
| Obsidian Charcoal `#151515` | Forms the primary matte page canvas, top header backdrop, and dark text ink inside yellow CTA buttons. | #151515 | #151515 | Never overlay with glassmorphism blur or decorative noise grain; Never pair with muted text darker than #c0c0c0 for readable copy |
| Warm Graphite `#1f1f1c` | Separates elevated dark UI containers, code blocks, and background columnar bar motifs from the #151515 canvas. |  | #1f1f1c | Never replace #151515 as the primary page canvas; Never nest Warm Graphite containers without a 1px #282828 border |
| Pure White `#ffffff` | Renders primary headlines, navigation links, card titles, monochrome logo lockups, and monoline icon strokes on dark grounds. |  | #ffffff | Never place over #faff69 or #eef400 fills; Never enclose white monoline icons inside filled colored badges |
| Silver Mist `#c0c0c0` | Sets secondary hierarchy including lead paragraphs, uppercase section eyebrows, feature descriptions, and attribution captions on dark surfaces. |  | #c0c0c0 | Never use on light grounds where contrast fails; Never use for hero headlines or primary CTA labels |
| Hairline Slate `#282828` | Draws 1px structural dividers for the 72px header border, multi-column feature grids, and secondary button outlines. |  | #282828 | Never use for readable text or technical icon strokes; Never exceed 1px stroke width on structural layout dividers |

Ratio on a typical screen: #151515 Obsidian Charcoal 62%, #1f1f1c Warm Graphite 18%, #ffffff Pure White 8%, #c0c0c0 Silver Mist 6%, #282828 Hairline Slate 3%, #faff69 ClickHouse Yellow 2%, #eef400 Volt Yellow 1%.
- Never: Unbranded third-party theme blues or multi-hue red, blue, and purple utility ramps
- Never: Warm reddish or off-palette ambient shadows behind dark sections
- Never: Multi-stop color gradients or iridescent AI-startup glows
- Never: Glassmorphic backdrop blur or film grain overlays on matte charcoal surfaces
- Never: Yellow text (#faff69 or #eef400) placed directly on white or light backgrounds

## Type

- basier (heading): Geometric sans-serif with tight proportions at weight 600 that gives imperative display headlines and card titles architectural weight.
- Inter (body): High-legibility screen sans-serif engineered for crisp rendering of 14px navigation controls, 18px technical paragraphs, and tracked eyebrows on dark surfaces.
- Inconsolata (mono): Narrow, clean humanist monospace that keeps SQL queries, CLI curl commands, and benchmark metrics scannable without bloating line width.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Display (H1) | 72px | 1 | 600 | Primary hero headlines in basier, supporting a single #eef400 emphasis phrase. |
| Section Heading (H2) | 36px | 1.25 | 600 | Major page section titles in basier; never used for 14px uppercase eyebrows. |
| Card Heading (H3) | 20px | 1.25 | 600 | Feature grid headings and module titles in basier. |
| Body | 18px | 1.375 | 400 | Hero lead copy and primary explanatory paragraphs in Inter. |
| UI & Small | 14px | 1.5 | 500 | Top navigation links, CTA button labels, and inline UI controls in Inter. |
| Eyebrow | 14px | 1.25 | 500 | Uppercase section kickers tracked at 0.35px in #c0c0c0 using Inter inside a semantic <p> or <span>. |
| Caption & Code | 12px | 1.33 | 400 | Attribution tags ('Powered by RunReveal') and footnotes in Inter, or compact technical metadata and inline CLI snippets in Inconsolata. |

- Two-tone hero headline: set the primary clause in #ffffff and the closing scale or speed phrase (1 to 3 words) in #eef400.
- Period-punctuated imperative stacks: break parallel action verbs into short sentences ('Build. Observe. Secure.').
- Uppercase tracked eyebrows: render section kickers at 14px Inter weight 500 with 0.35px letter-spacing in #c0c0c0.
- Monospace command strips: render SQL statements and one-line curl installers in Inconsolata on #1f1f1c containers.
- Never: Never assign an <h2> element to a 14px uppercase eyebrow; reserve h2 strictly for 36px headings.
- Never: Never introduce off-scale sizes such as 17.5px; snap all copy to the 12, 14, 18, 20, 36, and 72px steps.
- Never: Never set multi-line body copy in #eef400, #faff69, or all-caps.
- Never: Never use font weights outside 400, 500, and 600, or mix decorative italics into technical headlines.

## Form

- Grid: A 4px base spacing unit (scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 72, 96px) anchors a full-width dark canvas with a 72px header and equal-column feature strips divided by 1px #282828 hairlines.
- Radii: Hairline feature grid cells and flush structural tables 0px, Primary, secondary, and navigation buttons 4px, Dropdown menus, cards, and panel controls 8px, Large modals and standalone showcase containers 16px, Status badges and pill tags 9999px
- Shadow: Do not apply elevation drop shadows to cards, grids, or buttons; use only localized, soft-blurred #faff69 ambient glow halos anchored behind dark section transitions.
- Focus: 2px solid #faff69 outline with 2px offset on dark #151515 and #1f1f1c surfaces; 2px solid #151515 outline with 2px offset inside #faff69 CTA fills.
- Fix the top navigation bar at 72px height on #151515 with a 1px #282828 bottom border and the monochrome #ffffff logo lockup pinned top-left without background fills or glow.
- Separate multi-column feature grids with 1px #282828 horizontal and vertical hairlines rather than floating shaded cards, placing crisp 1.5px to 2px #ffffff monoline icons directly above each title.
- Standardize CTA button padding to 10px 16px (header) or 12px 24px (hero) with 4px corner radius, eliminating stray 2px and 6px radii.
- Use matte #1f1f1c vertical columnar bar silhouettes on #151515 hero backdrops and schematic architecture diagrams instead of lifestyle photography or 3D renders.

## Motion

- standard `cubic-bezier(0.4, 0, 0.2, 1)`: Default easing for hover states, button fills, border shifts, dropdowns, and focus transitions.
- fade `ease`: Restrained section opacity reveals and tab content swaps.
- pulse `cubic-bezier(0.4, 0, 0.6, 1)`: Live telemetry status dots and active streaming indicators.
- fast 150 ms: All micro-interactions including button hovers, link highlights, and border state changes.
- medium 300 ms: Dropdown panels, navigation drawers, and modal entrances.
- slow 500 ms: Once-only vertical fade-up reveals for major page sections on scroll.
- Default all interactive controls to 150ms using cubic-bezier(0.4, 0, 0.2, 1), and consolidate any stray 400ms durations into 300ms or 500ms.
- Keep hover states flat and instantaneous—shift fill, text, or border color without spring bounce, scale zoom, or drop-shadow lift.
- Play section fade-up reveals once per viewport entry at 500ms; never replay animations on scroll-up.
- Keep the 72px header, 1px hairline grids, and background columnar bar motifs completely static to anchor high-density technical copy.

## Voice

A principal database engineer speaking peer-to-peer at a systems conference—terse, empirical, and allergic to enterprise fluff.

- Website hero & product pages: Direct second-person imperatives ('Build', 'Offload', 'Deploy your way') speaking engineer to engineer.
- Documentation & CLI: Exact second-person instructions leading with executable commands, flags, and SQL syntax.
- Pricing & Cloud onboarding: Transparent second-person statements naming exact dollar floors, trial durations, and credit amounts upfront.
- Observability & security messaging: Matter-of-fact architectural phrasing focused on workload throughput, SRE visibility, and agentic scale.
- Open headlines with strong imperative verbs and state scale or real-time capability in the first clause.
- Back every performance claim with concrete architectural proof or verifiable numbers (e.g., 'at least 100x faster', '30 day trial and $300 credits', 'starting at $50/month').
- Use precise systems vocabulary—OLAP, OLTP, vectorized query execution, compression ratios, SQL, Parquet—without dumbing down technical concepts.
- Present open-source and self-hosted deployment paths beside ClickHouse Cloud CTAs so developers never hit a sales-only wall.
- Replace long narrative paragraphs with scannable feature blocks, schematic row-vs-column comparisons, or three concise bullets of seven words maximum.
- Never say: synergy, digital transformation, disruptive, paradigm shift, best-of-breed, turnkey, revolutionary, world-class

- Hero headline: "Build. Observe. Secure. At any scale."
- Performance benchmark: "Column-oriented storage and vectorized execution run OLAP queries at least 100x faster than row-based databases."
- Cloud trial subcopy: "Start a 30-day ClickHouse Cloud trial with $300 in credits, or deploy open-source locally with a single curl command."
- Pricing statement: "ClickHouse Cloud starts at $50/month—high compression cuts storage overhead while scaling compute to match workload."
- Error message: "Query exceeded the 16 GB memory limit on shard 2. Filter by partition key or enable external aggregation."
- Deployment flexibility: "Unlike closed-source warehouses, ClickHouse runs everywhere—local files, self-hosted clusters, or AWS, GCP, and Azure."

## Not us

- Lifestyle stock photography, smiling office teams, or glossy 3D abstract renders.
- Rainbow gradients, glassmorphic frosted cards, or soft pastel SaaS aesthetics.
- A sales-gated black box that hides pricing floors, trial terms, or open-source CLI commands.
- Casual meme-heavy developer banter that undermines mission-critical infrastructure credibility.
- Vague enterprise superlatives or multi-paragraph marketing essays devoid of benchmarks or SQL.
