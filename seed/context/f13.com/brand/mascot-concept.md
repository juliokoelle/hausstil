# Otto: mascot concept for F13

Otto is assembled from five raw SVG primitives—a lintel bar, a quarter-circle arc, two registration-dot eyes, and a single yellow anchor square—forming an abstracted F-profile drawn directly from F13's native vector grammar. Named in nod to Berlin's tradition of exact technical systems, he embodies a foundational model that constructs visuals from inspectable geometry rather than approximate pixels.

## Anatomy

- Silhouette: Two flat solid forms stacked along a flush vertical left spine: a sharp 0px-radius horizontal top bar overhanging a 90-degree quarter-circle body below, separated by a crisp horizontal negative-space channel. Zero outline strokes, limbs, drop shadows, or ornamental corners.
- Face: Two identical solid white circular cutouts aligned horizontally in the upper-left quadrant of the quarter-circle, echoing F13's corner registration dots. Otto never gets a mouth, nose, eyebrows, pupils, eyelids, blush, or illustrative shading.
- Proportions: Constructed on F13's 4px coordinate grid within a 48 by 52 unit bounding box. The top bar runs 48 units wide by 11 units tall with a 6 by 6 unit square flush in its top-right corner; a 4-unit white gap separates it from a 37-unit-radius quarter-circle, leaving an 11-unit right overhang; the two 5-unit circular eyes sit horizontally spaced 12 units center-to-center.
- Colors: Ink Black (#000000) fills the top bar and quarter-circle body; Canvas White (#ffffff) knocks out the two circular eyes and the horizontal channel; Signal Yellow (#ffcf22) occupies only the single top-right corner square, switching to Alert Red (#ff1f17) exclusively in fault states and Hairline Gray (#8c8c8c) in standby or blueprint wireframe views.

## Forms

- **Avatar** (24 to 32 px): Identifies F13 model responses inside prompt threads, API console headers, and SVG inspector toolbars.
- **Companion** (48 to 64 px): Anchors empty workspaces, active generation bars, and validation cards with understated system feedback.
- **Specimen** (96 to 160 px): Serves as a framed editorial artifact inside a 1px #8c8c8c viewport with four outer #000000 corner registration dots for release notes, onboarding, and 404 pages.
- **Blueprint** (96 to 160 px): Reveals Otto's underlying 1px #8c8c8c vector paths, radius construction lines, and #ffcf22 anchor square in developer documentation and SVG inspection explainers.

## States

- **Calm**: Default idle state in empty workspaces, documentation headers, and resolved screens.. Resting geometry: the top bar sits parallel across the 4-unit horizontal channel above the quarter-circle, the Signal Yellow square rests flush top-right, and both white circular eyes remain centered at equal diameter. (mascot/states/1-calm.png)
- **Working**: Active vector compilation while the model generates structured SVG coordinates.. Both white circular eyes shift 2 units right along their horizontal axis, the top bar rises 2 units vertically to widen the channel, and the Signal Yellow square translates back and forth along the top bar's upper edge. (mascot/states/2-working.png)
- **Exact**: A generated graphic compiles cleanly to spec or passes design-system verification.. The top bar settles 1 unit downward to tighten the horizontal channel into a crisp lock, both eyes stay level and centered, and the Signal Yellow square pulses 1 unit inward before returning to nominal 6 by 6 units. (mascot/states/3-exact.png)
- **Inspecting**: Parsing an uploaded design system, inspecting SVG DOM nodes, or awaiting clarification on ambiguous data constraints.. The top bar hinges upward by 4 degrees from its top-left corner while the quarter-circle spine stays strictly plumb vertical, and both circular eyes shift 2 units upward toward the raised bar. (mascot/states/4-inspecting.png)
- **Fault**: Schema validation fails, prompt data conflicts, or an API request returns an error.. The corner square changes from Signal Yellow (#ffcf22) to Alert Red (#ff1f17), the top bar offsets 2 units horizontally to the left to break the vertical spine, and both circular eyes flatten into crisp 1px-high horizontal white slits. (mascot/states/5-fault.png)
- **Standby**: Extended workspace inactivity, disconnected sessions, or collapsed background panels.. The top bar lowers 2 units to narrow the horizontal channel, both white circular eyes contract to 60 percent diameter in place, and the corner square shifts from Signal Yellow (#ffcf22) to Hairline Gray (#8c8c8c). (mascot/states/6-standby.png)

## Rules

- Allow at most one Otto per viewport; never repeat him as a list marker, background pattern, or decorative corner watermark.
- Maintain a strict minimum rendered height of 20px so the horizontal channel, circular eyes, and corner square remain crisp on standard pixel grids.
- Never place Otto over copy, inside data visualizations, or overlapping generated SVG specimens; isolate him on Canvas White (#ffffff) or Drafting Gray (#f0f0f0) with clear space equal to at least half his height.
- Keep Signal Yellow (#ffcf22) on Otto's corner square as his sole brand accent, and maintain generous separation whenever a Signal Yellow primary CTA button shares the same panel.
- Never apply outlines, drop shadows, gradients, rounded corners on the top bar, or added facial features; Otto always renders as flat, sharp-cornered vector fills.
- Reserve Alert Red (#ff1f17) exclusively for the Fault state during genuine validation or system errors, and never recolor Otto's Ink Black body to match external themes.
- Exclude Otto from dense API reference tables, legal pages, billing forms, and exported client SVG files; he belongs to F13 system states, never customer deliverables.

## Motion

- Remain completely still at least 90 percent of the time on screen, animating only to register a genuine system state change or user input.
- Blink sparingly while idle—once every 8 to 12 seconds—by collapsing both circular eyes to 1px horizontal white lines and restoring them within 150ms using ease-out.
- Execute micro-transitions such as eye shifts, bar lifts, and color switches in 150ms to 200ms with ease-out or cubic-bezier(0.4, 0, 0.2, 1), reserving 600ms to 900ms with cubic-bezier(0.16, 1, 0.3, 1) strictly for Specimen reveals and Bluep
- Never squash, stretch, bounce, float, bob continuously, or tilt the quarter-circle body off its vertical axis; every motion obeys rigid orthogonal translation or calibrated geometric hinging.

## Scenes

- Empty SVG generator workspace: Sits centered at 48px in his Calm state on a sparse #8c8c8c crosshair grid above a single understated prompt field, disappearing the moment the first vector path renders.
- Live generation status cell: Switches to Working at 24px inside the hairline-bordered status header while coordinates compile in seconds, locking briefly into Exact when the editable SVG is ready.
- Design-system ingestion panel: Holds his Inspecting state at 48px beside a token checklist while F13 reads an organization's color, typography, and spacing rules into context.
- 404 and system fault screens: Appears as a 128px Specimen inside a 1px #8c8c8c frame with four outer #000000 registration dots in his Fault state, paired with terse declarative copy such as 'Coordinate not found.'.
