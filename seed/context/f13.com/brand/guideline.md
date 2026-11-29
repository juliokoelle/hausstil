# F13: brand guideline

Version 1.2. Follow it for anything F13 shows to the outside world.

## Core

- Claim: "Visualize anything."
- Idea: F13 treats AI graphics as structured engineering drawings rather than approximate images, generating editable, true-to-spec SVGs in seconds.
- Register: between technical drafting sheets and live developer tooling. It takes monochrome discipline, sharp grids, and unhurried typographic hierarchy from technical drafting sheets, and pairs them with the direct language, fast feedback, and inspectable output of live developer tooling.

- **Precision**: Every coordinate, dimension, and label stays faithful to real-world data and brand specifications. 1px #8c8c8c hairlines, 0px corners, outer corner registration dots, and exact vector specimens.
- **Structure**: Graphics are inspectable systems of discrete elements that teams can modify and reason over, not flattened rasters. Joined hairline navigation cells, sparse '+' coordinate grids, and live editable SVG outputs.
- **Restraint**: Nothing appears on the canvas unless it carries structural or informational weight. Uniform 400-weight saans, zero drop shadows, monochrome hierarchy, and #ffcf22 reserved strictly for primary actions and data focus.
- **Speed**: Production-grade visuals arrive at the pace of live engineering and design workflows. Terse declarative copy ('in seconds, not minutes') and crisp 150ms–200ms UI control transitions.

- A drafting sheet pinned at four corners by black registration dots over a faint coordinate grid.
- An architectural plate where every line holds a true measurement and can be edited without redrawing the sheet.
- A dedicated extra function key (F13) built specifically to output structured, inspectable visual artifacts.
- A cartographic print where black ink, white paper, and a single yellow highlight make dense information immediately legible.

Verdict: F13 has an unusually distinctive, category-defining visual system: 0px drafting-sheet geometry, uniform 400-weight saans, and monochrome clarity punctuated by Signal Yellow immediately separate it from generic AI labs. The current implementation drifts in two measurable areas: near-duplicate light grays (#f5f5f5 competing with #f0f0f0) plus untokenized #222222 charcoal dilute the surface scale, and embedded SVG specimens leak Helvetica and fractional sub-10px text into page-level styles. Consolidating surfaces onto the six core tokens and isolating specimen SVGs will make the identity airtight

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Canvas White `#ffffff` | Serves as the primary drafting-sheet background for pages, navigation cells, form inputs, and vector specimen frames. |  | #ffffff | Never overlay with gradients, grain, or drop shadows.; Never stack Canvas White panels on Drafting Gray without a 1px #8c8c8c border. |
| Drafting Gray `#f0f0f0` | Distinguishes secondary UI containers, inactive panels, and active surface cells from the white canvas. | #f0f0f0 |  | Never pair alongside near-duplicate neutrals like #f5f5f5.; Never use for borders, icons, or body copy. |
| Ink Black `#000000` | Carries primary typography, the F13 monogram, primary button labels, vector linework, and outer corner registration dots. | #000000 |  | Never substitute untokenized dark charcoal (#222222) for primary text.; Never flood full-bleed page sections with solid black backgrounds. |
| Hairline Gray `#8c8c8c` | Renders every 1px structural border, the sparse '+' coordinate grid markers, and muted secondary copy. | #8c8c8c |  | Never thicken structural borders past 1px.; Never use for primary headlines or CTA button labels. |
| Signal Yellow `#ffcf22` | Fills primary call-to-action buttons, marks focal data points inside showcased SVGs, and anchors sparse single-square grid accents. | #ffcf22 | #ffcf22 | Never place #ffffff text on Signal Yellow—always set labels in #000000.; Never use as a card background, paragraph text color, or decorative banner. |
| Alert Red `#ff1f17` | Communicates form validation errors and critical system failure states exclusively. | #ff1f17 | #ff1f17 | Never use for marketing badges, highlights, or decorative accents.; Never place directly adjacent to Signal Yellow on the same button or cell. |

Ratio on a typical screen: Canvas White (#ffffff) 65%, Drafting Gray (#f0f0f0) 18%, Ink Black (#000000) 10%, Hairline Gray (#8c8c8c) 4%, Signal Yellow (#ffcf22) 3%, Alert Red (#ff1f17) — error states only 0%.
- Never: Near-duplicate light gray surfaces (#f5f5f5) that erode the contrast step between #ffffff and #f0f0f0.
- Never: Untokenized dark charcoal (#222222) in backgrounds or copy outside #000000 Ink Black.
- Never: White (#ffffff) text or icons placed over Signal Yellow (#ffcf22).
- Never: Color gradients, frosted glass blur, film grain, or colored glow shadows.
- Never: Multi-color UI chrome or decorative accents outside #ffcf22 and #ff1f17.

## Type

- saans (heading): Clean neo-grotesque geometry at weight 400 with +0.24px tracking delivers calm technical authority without heavy bold display styles.
- saans (body): Holds sharp legibility across compact 10px–16px UI cells, buttons, and technical explanations.
- ui-monospace (mono): Aligns SVG code, coordinate values, API parameters, and numerical telemetry in fixed-width columns.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Display | 28px | 1.2 | 400 | Hero headlines and top-level product statements; set with 0.24px letter-spacing and a terminal period. |
| H1 | 24px | 1.2 | 400 | Primary page and section headings; set with 0.24px letter-spacing and a terminal period. |
| H2 | 24px | 1.2 | 400 | Major secondary divisions matching H1 geometry, separated by vertical rhythm and 1px hairlines. |
| H3 | 16px | 1.28 | 400 | Active specimen prompts, card headings, and compact subsection titles at 0px letter-spacing. |
| Body | 12px | 1.28 | 400 | Paragraph copy, navigation cell labels, form inputs, and primary CTA button text at 0px letter-spacing. |
| Small | 10px | 1.3 | 400 | Scroll indicators, micro metadata, table footnotes, and auxiliary caption labels. |

- Terminal-period headlines: close Display and H1 lines with a period (e.g., 'Visualize anything.', 'Get in touch.') to anchor a calm drafting-sheet cadence.
- Stepped prompt hierarchy: render the active demo prompt in #000000 and fade queued prompts into #8c8c8c below it.
- Selective headline tracking: apply +0.24px letter-spacing strictly at 24px–28px while keeping 10px–16px copy at 0px.
- Scoped specimen type: isolate SVG diagram labels inside encapsulated viewBox frames so graphic scaling never leaks into page CSS.
- Never: Never use bold (700) weight in UI copy; establish hierarchy through size, spatial separation, and #000000 vs #8c8c8c contrast at weight 400.
- Never: Never set buttons, navigation links, or headings in all-caps.
- Never: Never apply decorative italics to marketing headlines or UI controls.
- Never: Never allow fallback system fonts like Helvetica or sub-10px fractional sizes to bleed out of embedded SVG specimens into page typography.

## Form

- Grid: Every margin, cell, and padding value snaps to a 4px base unit (4, 8, 12, 16, 24, 32, 48, 64px) over an open canvas anchored by sparse #8c8c8c '+' coordinate crosshairs.
- Radii: Buttons & CTAs 0px, Cards, panels & specimen frames 0px, Navigation cells & form inputs 0px, Registration dots, status indicators & map markers 9999px
- Shadow: Never. Keep elevation completely flat (box-shadow: none) and define boundaries exclusively with 1px solid #8c8c8c hairlines or clean #ffffff to #f0f0f0 surface shifts.
- Focus: Render a sharp 0px-radius 1px solid #000000 focus border (2px offset outline on standalone controls, or border swap from #8c8c8c to #000000 on joined hairline inputs) with zero glow or blur.
- Assemble related horizontal elements—such as the top navigation bar and waitlist input + CTA—as joined cells sharing 1px solid #8c8c8c hairlines.
- Frame featured SVG specimens inside a 1px solid #8c8c8c rectangle flanked outside each corner by four solid #000000 circular registration dots.
- Keep layouts airy: apply at least 32px internal padding on content cards, 0px 16px horizontal padding on CTA buttons, and zero bullet lists in hero or card summaries.
- Center the solid #000000 F13 monogram inside a square #ffffff cell framed by a 1px #8c8c8c hairline with generous surrounding clear space.

## Motion

- ui-out `ease-out`: Hover fills, border shifts, and direct button feedback.
- standard `cubic-bezier(0.4, 0, 0.2, 1)`: Input focus transitions, prompt queue steps, and compact UI state swaps.
- expo-out `cubic-bezier(0.16, 1, 0.3, 1)`: Vector specimen reveals, coordinate sweeps, and showcase artifact settles.
- fast 150 ms: CTA hover transitions and immediate micro-control state changes.
- base 200 ms: Navigation cell states, form focus swaps, and interactive control feedback.
- slow 600 ms: Specimen cross-fades and structured SVG data updates.
- showcase 900 ms: Full hero vector artifact transitions settling inside the hairline viewport.
- Snap all interactive UI controls within 150ms–200ms so buttons and inputs feel immediate and exact.
- Reserve 600ms–900ms exponential ease-out settles exclusively for vector graphics transitioning inside specimen frames.
- Never use spring bounces, elastic overshoots, hover elevation lifts, or parallax scroll tricks.
- Keep structural hairlines, outer corner registration dots, and the '+' coordinate grid completely static while content transitions inside.

## Voice

A Berlin drafting engineer who answers every question in two dry, exact sentences and never raises their voice.

- Website: Direct second-person ('you', 'your design system') paired with matter-of-fact third-person statements about F13's models.
- Product & API: Plain imperative instructions ('Describe what you need', 'Feed in your design system') with zero conversational filler.
- Blog & Updates: Restrained first-person plural ('we') anchored in verifiable capabilities, benchmarks, and visual proofs.
- End major headings with a terminal period ('Visualize anything.', 'Get in touch.') and use zero exclamation marks anywhere.
- Lead with verifiable engineering outcomes—clean SVG output, real-world data grounding, speed in seconds—using plain verbs like 'builds', 'generate', and 'arrive'.
- Limit card and hero subheadlines to a single crisp sentence (under 12 words on compact cards) and avoid bullet lists.
- Contrast editable, true-to-spec vector graphics against approximate raster imagery without naming competitors.
- Write every demo prompt with concrete, data-specific scenarios (named cities, dates, geometric proofs, anatomical labels) rather than vague placeholders.
- Never say: revolutionary, game-changing, magical, disruptive, hyper-realistic, 10x, world-class, artistic masterpieces, stunning, effortless

- Hero headline: "Visualize anything."
- Positioning statement: "Frontier image models excel at expressive imagery, but professional work demands more: true-to-spec visuals grounded in reality."
- Speed proof: "Responses arrive in seconds, not minutes."
- Output fidelity: "Every result is a clean SVG you can use and rework anywhere."
- Form validation error: "Enter a valid work email address to join the waitlist."
- Empty prompt input: "Describe the chart, map, or diagram you need, including data and labels."

## Not us

- Not a generative art toy: never show painterly illustrations, decorative 3D renders, or approximate raster pictures.
- Not dark-mode AI sci-fi: never use glowing black canvases, purple gradients, glassmorphism, or futuristic display fonts.
- Not soft SaaS friendliness: no rounded pill buttons, floating drop-shadow cards, emoji microcopy, or exclamation marks.
- Not startup hype copy: never claim outputs are magical, revolutionary, or effortless when plain engineering facts state the truth.
- Not cluttered marketing layouts: never pack cards with bullet points, competing accent colors, or heavy 700-weight bold headings.
