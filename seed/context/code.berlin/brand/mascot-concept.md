# Karo: mascot concept for CODE University of Applied Sciences

Karo comes directly from the opposing angle brackets in the C<>DE wordmark, closing them around a central diamond—German "Karo"—in the same sharp geometric vocabulary as CODE's Neoform program icons. Turning an empty code tag into a standing, self-directed companion makes the character unmistakably theirs: a modular partner built to pair up and turn open questions into working projects.

## Anatomy

- Silhouette: A crisp, zero-radius horizontal hexagon built from two heavy outer angle brackets (< and >) with flat top and bottom edges, standing on two right-angled L-shaped legs whose feet point outward left and right, with no arms or neck.
- Face: Two vertical Pure White (#ffffff) rectangular bar eyes—read like terminal cursors—centered inside the dark diamond core; it never gets a mouth, eyebrows, pupils, nose, blush, or curved features.
- Proportions: The hexagonal torso sits at roughly a 4:3 width-to-height ratio above legs measuring one-third of the torso height, with the central diamond spanning half the total width, uniform bracket stroke weights, sharp 0px corners everywhere, and a deliberate vertical Volt Lime break on the top-left shoulder that keeps the geometry from feeling sterile.
- Colors: Carbon Black (#111111) forms the outer bracket shell, inner diamond core, and L-shaped legs; Volt Lime (#c9fe6e) fills the twin inner chevron bands; Pure White (#ffffff) is reserved strictly for the two vertical bar eyes, while Orchid Violet (#8170ef) and gradients are never applied to Karo.

## Forms

- **Glyph** (16 to 28 px): Act as a compact system badge in student portal tabs, project commit markers, and compact UI labels by cropping strictly to the diamond core and twin bar eyes without legs.
- **Companion** (48 to 96 px): Anchor focused digital moments—empty states, application milestones, and onboarding prompts—as the full-body standing figure.
- **Standee** (120 to 240 px): Serve as a crisp editorial accent on event slides, campus wayfinding cards, and degree-finder intro blocks alongside DM Mono metadata.
- **Sticker** (40 to 80 mm physical): Live as a physical, zero-radius chamfered die-cut mark on Berlin campus laptops, orientation kits, and partner hackathon gear.

## States

- **Idle**: Default resting presence on portal welcome panels, quiet helper cards, or orientation signposts.. Both Pure White vertical bar eyes sit centered and evenly spaced inside the Carbon Black diamond, the outer brackets stay tightly nested around the Volt Lime chevrons, and both L-shaped feet rest flat on the baseline. (mascot/states/1-idle.png)
- **Curious**: A prospective student opens the degree explorer, expands a learning-concept prompt, or starts a new project brief.. Both bar eyes shift horizontally toward the adjacent copy with the leading eye elongated 20 percent taller, the hexagonal torso tilts 4 degrees toward the top-left lime break, and the trailing foot lifts slightly off the baseline. (mascot/states/2-curious.png)
- **Pairing**: Students match into interdisciplinary project teams, book a professor-mentor slot, or RSVP for a Berlin campus tour.. The outer Carbon Black brackets slide outward by one stroke-width to reveal wider Volt Lime chevron bands, the two vertical eyes separate slightly to read open and attentive, and both feet plant firmly on the baseline. (mascot/states/3-pairing.png)
- **Working**: The system is validating an application step, saving a dynamic semester plan, or syncing project data.. The twin bar eyes blink alternately in a crisp terminal-cursor beat while the left and right Volt Lime chevrons step subtly inward and outward in opposition, with the legs held completely still. (mascot/states/4-working.png)
- **Shipped**: A real milestone lands—submitted Bachelor's or Master's application, completed assessment challenge, or confirmed event seat.. The entire body rises cleanly one foot-height above the baseline with legs aligned straight down, the outer brackets open slightly to brighten the Volt Lime chevrons, and both vertical bar eyes shift upward toward the top point of the diamond. (mascot/states/5-shipped.png)
- **Blocked**: Form validation catches a missing credential, a filter returns zero modules, or a visitor hits a 404 route.. The outer brackets clamp inward to pinch the Volt Lime chevrons to narrow slivers, the left bar eye drops 20 percent lower than the right in a crisp asymmetric stagger, and the torso sits lower over shortened legs. (mascot/states/6-blocked.png)

## Rules

- Show at most one Karo per viewport or printed spread; never group multiple Karos into crowds, teams, or decorative patterns.
- Never render full-body Karo below 48 px; switch to the legless Glyph form between 16 and 28 px, and omit Karo completely below 16 px.
- Keep Karo strictly off candid campus photography, headlines, body copy, and the C<>DE wordmark, maintaining at least half a torso-width of clean #ffffff, #f4f4f4, or #111111 clear space.
- Preserve Karo's exact three-color palette (#111111, #c9fe6e, #ffffff) and 0px corners; never recolor the chevrons in Orchid Violet (#8170ef), never add drop shadows or gradients, and separate Karo from #c9fe6e CTA buttons so it never compet
- Keep Karo completely out of legal disclosures, Usercentrics consent modals, state accreditation footnotes, tuition contracts, and primary hero imagery of real students.
- Never dress Karo in props or costumes (no graduation caps, headphones, laptops, or seasonal accessories) and never attach speech bubbles or emoji reactions.

## Motion

- Keep Karo completely at rest for at least 85 percent of its time on screen, triggering motion only on deliberate state transitions or user actions.
- In idle states, allow only a single sharp cursor-style blink—scaling the twin #ffffff bar eyes vertically to 0 and back in 200ms—every 6 to 9 seconds, never in sync with adjacent UI motion.
- Drive structural pose shifts and bracket expansions with CODE's 600ms ease-in-out cadence, and reserve brisk 200ms to 300ms cubic-bezier(0.4, 0, 0.2, 1) timing for eye shifts, blinks, and hover tilts.
- Never apply rubbery squash-and-stretch, idle bouncing, waving, walking cycles, or continuous looping animations outside an active Working state.

## Scenes

- Application submission confirmation: Appears at Companion scale in the Shipped state inside a 0px-radius #ffffff card with a 1px #c6c6c6 border, paired with three concise DM Mono next-step bullets and a single #c9fe6e CTA.
- Dynamic curriculum explorer empty filter: Rests in the Curious state on a #f4f4f4 Chalk Grey surface when a student's custom semester filter matches no courses, directing attention to a clean reset action.
- Berlin campus orientation & project pitch day: Stands as a crisp Standee in the Pairing state on check-in signage and die-cut laptop stickers next to QR codes that match incoming students with mentors and project tables.
- 404 page and broken route fallback: Holds the Blocked state against a clean #ffffff canvas above a sharp DM Mono status line and direct links back to Bachelor's programs, Master's programs, and the campus events calendar.
