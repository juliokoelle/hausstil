# Tove: mascot concept for {Tech: Europe}

Tove draws from the European beaver—native across the continent from Iberia to the Baltics and nature's most relentless infrastructure builder—recast in satin chrome with a recessed terminal visor and twin cursor eyes. That fusion of unglamorous physical construction and {Tech: Europe}'s dark monospace interface makes the character unmistakably theirs: built to ship across 38 countries without ceremony or hype.

## Anatomy

- Silhouette: A compact, upright capsule torso with two small rounded ears at the crown, short paddle-like arms pressed close to the sides, stubby feet with no ankles, and a broad flat beaver tail curving up behind the lower back. Always framed in a slight three-quarter turn so the paddle tail reads cleanly again
- Face: A recessed, glossy oval terminal visor displaying only two glowing vertical pill-shaped eyes that echo monospace block cursors. It never gets a mouth, nose, eyebrows, pupils, blush marks, or articulated eyelids.
- Proportions: Stands roughly 1.4 heads tall with the dark visor occupying the upper-center third of the body, ears sized to one-tenth of head width, limbs kept short and jointless, and the paddle tail extending out to half the torso's width for visual balance.
- Colors: Void Canvas (#09090b) and Terminal Surface (#111114) form the recessed visor glass; Terminal White (#ffffff) is reserved strictly for the glowing eyes and crisp chrome speculars; Muted Ash (#b6b6b7) and Shadow Slate (#27272a) shape the brushed-metal body and tail shading; Terminal Green (#22c55e) appears only as a razor-thin luminous rim light tracing the outer silhouette.

## Forms

- **Cursor Badge** (16 to 32 px): Carries only the dark oval visor and twin white pill eyes as a crisp avatar, favicon, or community status mark where full-body chrome detail would blur.
- **ASCII Sprite** (48 to 96 px wide (8px Kode Mono)): Renders Tove's silhouette and visor strictly in monospace glyphs for CLI output, documentation headers, newsletter footers, and empty terminal frames.
- **UI Spot** (96 to 160 px): Anchors quiet product moments such as registration confirmations, empty job-board filters, and 404 panels inside dedicated ASCII boxes.
- **Hero Render** (240 to 480 px): Presents the full satin-chrome 3D sculpture with its #22c55e rim glow on event announcements, Applied AI Conf stage screens, and physical hackathon badges.

## States

- **Idle**: Default resting presence on footer blocks, documentation endcaps, and standby event screens.. Upright three-quarter stance, arms resting flat at the flanks, paddle tail poised low behind the back, and both white vertical pill eyes centered at full brightness.
- **Building**: Active loading states, live hackathon countdowns, or long-running application submissions.. Torso leans forward 8 degrees, both stubby arms angle slightly down and inward, tail flattens horizontally for leverage, and the two vertical pill eyes shorten by half while shifting slightly downward inside the visor. (mascot/states/2-building.png)
- **Shipped**: Confirmed event registrations, submitted Sandbox residency applications, or successful newsletter signups.. Posture stands tall with the crown lifted slightly, paddle tail angled 15 degrees higher, and the two white pill eyes curve cleanly upward into minimal inverted-U arcs without adding a mouth. (mascot/states/3-shipped.png)
- **Scanning**: Filtering the curated jobs board, searching European hubs, or returning zero search matches.. Body stays planted and still while both pill eyes slide together toward the left or right edge of the dark visor and elongate vertically by 15 percent. (mascot/states/4-scanning.png)
- **Blocked**: 404 error routes, failed form validation, or closed hackathon capacities.. Arms tuck tighter against the torso, tail drops flat to the baseline, the pill eyes flatten into two crisp horizontal minus bars, and the #22c55e rim glow recedes to Shadow Slate (#27272a). (mascot/states/5-blocked.png)
- **Offline**: Archived event pages, post-lock-in wrap-ups, or scheduled maintenance notices.. Body settles slightly lower on its stubby feet, tail tucks inward behind the silhouette, eyes compress into two dim Muted Ash (#b6b6b7) hairline slits, and the green rim light turns off completely. (mascot/states/6-offline.png)

## Rules

- Show at most one Tove per viewport or printed piece; never duplicate, crowd, or stage multiple copies in the same scene.
- Never render the full-body chrome sculpture smaller than 64 px tall; switch to the visor-only Cursor Badge at 16 to 32 px or the ASCII Sprite inside text-first layouts.
- Never place Tove behind, behind-opacity, or overlapping Kode Mono copy, ASCII borders, form inputs, or partner logo strips; isolate it in its own clean cell or margin.
- Display Tove exclusively on Void Canvas (#09090b) or Terminal Surface (#111114) dark surfaces so the chrome falloff and green rim light remain legible; never place it on white or light backgrounds.
- Keep Terminal Green (#22c55e) restricted to Tove's thin silhouette rim glow—never recolor the body green, and never place Tove immediately adjacent to a solid green primary CTA button.
- Keep Tove off legal notices, partner recruiting decks, investor materials, and raw documentary event photography so the character stays a precise builder marker rather than decorative clutter.

## Motion

- Tove stays completely motionless at least 85% of the time, holding the quiet stillness of an idle command prompt.
- Blinks occur once every 5 to 8 seconds as a crisp 120ms vertical compression of both pill eyes into thin horizontal bars and back, never winking or fluttering.
- Every transition between states uses the brand's single 300ms ease timing curve with zero spring, bounce, rubbery overshoot, or squash-and-stretch.
- Never animate Tove walking, jumping, waving, spinning, or tracking the user's pointer across the screen; limit movement strictly to visor eye changes and subtle state swaps.

## Scenes

- Hackathon registration confirmation box: Appears once in the Shipped state at UI Spot scale inside a dashed +---+ ASCII frame beside the builder's city, venue coordinates, and calendar download link.
- Curated jobs board empty filter state: Sits left-aligned in the Scanning state inside a Terminal Surface (#111114) frame above a single direct Kode Mono line prompting the engineer to widen the city or stack filter.
- Applied AI Conf and Sandbox intermission screens: Holds the Idle state as a Hero Render on the dark auditorium backdrop beside the live monospace talk schedule, anchoring the room between technical demos without distracting from speakers.
