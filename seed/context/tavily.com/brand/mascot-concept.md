# Tavi: mascot concept for Tavily

Tavi grows directly out of Tavily's rounded-square three-arrow mark and tactile pill controls, condensing the web access layer into a single dark retrieval block topped with one directional teal pointer. Named as a clipped shorthand for Tavily, it turns the company's work of pulling structured, verified chunks from the live web into a quiet, hardware-like sensor that belongs solely to an evidence-first API.

## Anatomy

- Silhouette: A beveled rounded square echoing Tavily's 20px card geometry, with a crisp top inset highlight, weighted lower edge, and a single rounded-triangle pointer tab rising from the upper-right shoulder like a compass notch or directional cursor. It has no limbs, antennae, tails, or detached floating eleme
- Face: Two horizontal Warm Ivory pill eyes set slightly right of center, each housing a circular Obsidian Ink pupil that tracks along the pill slot like a precision toggle. It never gets a mouth, eyebrows, eyelids, nose, blush, or props.
- Proportions: The body sits on a 1:1 square footprint with corner radii at roughly 22% of its width. The top-right pointer rises 18% above the upper edge across 28% of the top width; each eye pill spans 18% of the body width by 8% of its height, separated by a 9% gap and aligned 42% down from the top.
- Colors: Body graded from Warm Charcoal (#3c3a39) at the upper bevel to Obsidian Ink (#1f1e1e) at the base with a faint top inset rim; pointer tab filled in Pine Teal (#5f8072) with a Sage Mist (#81b09a) edge highlight; eye pills in Warm Ivory (#fffcf6) with Obsidian Ink (#1f1e1e) pupils. Never tinted in saturated primary hues, pure #ffffff, or pure #000000.

## Forms

- **Glyph** (16 to 24 px): Marks system-generated agent notes, CLI output prefixes, and compact status banners using a flat, highlight-free silhouette.
- **Avatar** (28 to 48 px): Identifies Tavily in developer docs, SDK changelog entries, API playground headers, and support replies with full beveled shading.
- **Companion** (64 to 120 px): Anchors empty states, API key onboarding cards, and benchmark callouts where live retrieval status needs a calm focal point.
- **Display** (160 to 240 px): Stands alone on 404 pages, release announcements, and physical developer swag surrounded by open Warm Ivory canvas.

## States

- **Idle**: Default resting state on empty playground panels, onboarding cards, and static documentation.. The body sits level and squared; both Warm Ivory pill eyes hold Obsidian Ink pupils at the right cap of their tracks, and the Pine Teal pointer rests at its default upper-right angle. (mascot/states/1-idle.png)
- **Scanning**: An active search, extract, crawl, or research request is retrieving live web sources.. Both pupils glide in unison from the left end to the right end of their horizontal pill tracks while the Pine Teal pointer lifts 4% higher along its shoulder axis. (mascot/states/2-scanning.png)
- **Verified**: A query returns grounded chunks, passes content validation, or finishes a benchmark evaluation.. Pupils lock dead-center inside the pill tracks, eye pill height opens 10% taller for crisp focus, and the Sage Mist rim along the pointer catches a brighter top edge. (mascot/states/3-verified.png)
- **Alert**: Security middleware blocks prompt injection, strips PII leakage, or rejects a malicious source.. Eye pills compress vertically by 25% into tight horizontal bands with pupils centered; the Pine Teal pointer drops 6% closer to the shoulder while the body remains completely still. (mascot/states/4-alert.png)
- **Waiting**: Queued crawl jobs, rate-limit windows, or scheduled indexing tasks are pausing for the next interval.. Pupils rest at the lower-left inner edge of each pill track and pill height narrows by 15%, keeping the rounded-square body settled and quiet. (mascot/states/5-waiting.png)
- **Empty**: A search returns zero matching sources or a new workspace has not yet fired an API call.. Both pupils rest at the far-left cap of their horizontal pills, looking across the open margin, while the silhouette and bevel stay neutral. (mascot/states/6-empty.png)

## Rules

- Limit presence to at most one Tavi per viewport, product screen, or documentation page.
- Respect minimum sizes of 16px for the flat Glyph form and 28px for the beveled Avatar form, never shrinking the eye pills below 2px tall.
- Never place Tavi over body copy, code blocks, JSON responses, or frosted-glass search inputs; preserve clear margin equal to at least half its body width on every side.
- Reserve Pine Teal (#5f8072) and Sage Mist (#81b09a) strictly for the top-right pointer tab; never recolor the charcoal body to teal or apply high-saturation accent colors.
- Keep Tavi out of the 89px navigation header, primary CTA pill buttons, benchmark comparison tables, and legal or compliance notices.
- Place Tavi exclusively on Warm Ivory (#fffcf6) or Soft Stone (#f7f7f5) surfaces—never directly over sunlit landscape photography or unframed Obsidian Ink backgrounds.

## Motion

- Stay completely at rest at least 90% of the time, moving only on genuine request transitions or subtle ambient blinks.
- Execute pupil glides and blinks in 150–200ms using cubic-bezier(0.4, 0, 0.2, 1) to match Tavily's button and tab control snaps.
- Trigger ambient blinks no more than once every 8 to 14 seconds by collapsing eye pill height to a 2px horizontal line for 150ms without deforming the outer block.
- Reserve 400–600ms cubic-bezier(0.22, 1, 0.36, 1) deceleration curves for panel reveals and pointer settles; Tavi never bounces, squashes, floats, spins, or waves.

## Scenes

- API Playground response pane (/search, /extract, /crawl): A 72px Companion Tavi rests in the open Soft Stone output panel in its Idle state, shifts to Scanning during an active API call, and settles into Verified as structured markdown chunks appear.
- Security and content validation log rows: A 20px flat Glyph Tavi prefixes filtered event rows in its Alert state whenever Tavily blocks a prompt injection payload or strips PII from an extracted page.
- Zero-results and 404 documentation pages: A 160px Display Tavi sits alone on Warm Ivory space in its Empty state above a concise Suisse Intl Mono status line and a single pill button returning to /docs.
