# Tara: mascot concept for Starnotch

Tara fuses the two halves of Starnotch into a single optical object: a translucent five-pointed star built around a glossy hardware-black oval lifted directly from the MacBook notch. Conceived as a quiet piece of glass hardware rather than a cartoon companion, she turns local coding-agent state and personal memory into one calm visual signal at the top edge of the display.

## Anatomy

- Silhouette: A soft, plump five-pointed jelly-glass star with deeply rounded tips, gentle valleys, a subtle 6-degree counter-clockwise tilt, crisp white specular rim highlights, and a diffused outer aura—never sharp spikes, limbs, or flat vector outlines.
- Face: A centered horizontal glossy-black oval visor carrying one small upper-left specular dot and two vertical pill-shaped pure white eyes; it never gets a mouth, eyebrows, pupils, cheeks, nose, or accessories.
- Proportions: Inscribed in a balanced square where the dark oval spans roughly 46% of total width and 36% of height, each vertical white pill eye stands about 38% as tall as the oval at a 1:2.2 width-to-height ratio, and all five lobes share near-equal visual weight so the silhouette holds down to 16 px.
- Colors: Her canonical Nova form layers a Nova Blue (#3050ff) translucent core into Nova Violet (#aa59ff) and a soft pink-violet luminous rim, paired with pure hardware black (#000000) for the oval face and pure white (#ffffff) for the eyes and tiny four-point internal sparkles; the jelly body shifts strictly into the six Astra colourways—Mint (#27e7b3), Nova (#3050ff), Aurora (#ff59b3), Cosmo (#956ce7), Sol (#ff9b30), and Rosé (#ffbfda)—to encode agent effort, or into Turn Magenta (#e246c4) exclusively when an agent waits for human input.

## Forms

- **Notch Pip** (16 to 22 px): Signals live coding-agent status, effort colourway, or a waiting approval inside the black hardware notch strip.
- **App Mark** (24 to 48 px): Anchors the macOS app icon and navigation lockup alongside the medium SF Pro Display Starnotch wordmark without borders or badges.
- **Memory Avatar** (32 to 44 px): Identifies Tara's local-memory answers, meeting recalls, and session summaries inside the expanded notch drawer.
- **Stage Hero** (120 to 240 px): Establishes the jelly-glass materiality, four-point internal sparkles, and soft rim glow on landing stages and release notes.

## States

- **Calm**: No coding agents are active and the notch rests quietly at the top of the screen.. Held at her default 6-degree tilt in Nova Blue-to-Violet (#3050ff to #aa59ff) with full vertical white pill eyes centered in the dark oval and a steady, low-key rim glow. (mascot/states/1-calm.png)
- **Running**: One or more local coding agents such as Claude Code, Codex, or Cursor are actively working.. Tinted to the active session's Astra effort colourway (defaulting to Nova #3050ff) with the body still and both white pill eyes shifted slightly upward-right in unison as if reading output. (mascot/states/2-running.png)
- **Waiting**: An agent pauses on an approval or question and it is strictly the user's turn.. Jelly core and rim glow shift cleanly to Turn Magenta (#e246c4), the silhouette levels 3 degrees upright, and both white pill eyes center directly forward with a slight increase in vertical prominence. (mascot/states/3-waiting.png)
- **Done**: An agent task or build finishes cleanly with no further input needed.. Translucent shell illuminates in Mint Done (#27e7b3) with brighter four-point internal sparkles while both vertical white pill eyes shorten gently into rounded capsules lifted 2 px higher in the dark oval. (mascot/states/4-done.png)
- **Recalling**: Tara reads local Markdown notes, calendar entries, or meeting memory to answer a prompt.. Nova Blue core deepens around brighter upper-lobe sparkles while both white pill eyes glance upward-left and narrow slightly in width to signal quiet lookup. (mascot/states/5-recalling.png)
- **Quiet**: Quiet during meetings is active or the display is in a calm rest period.. Outer aura recedes almost completely into the hardware-black bezel, tint settles into subdued Cosmo (#956ce7), and both white pill eyes compress vertically into calm, thin horizontal dashes. (mascot/states/6-quiet.png)

## Rules

- Show at most one Tara per screen or expanded notch view; never repeat her across stacked agent rows or card grids.
- Maintain a 16 px minimum size; below 24 px, remove the internal four-point sparkles so the dark oval and two white eyes stay legible.
- Never place Tara behind or over body copy, shortcuts, or terminal logs; keep clear space of at least half her diameter around her outer glow.
- Reserve the Nova gradient (#3050ff to #aa59ff) as her default brand colourway, restrict Turn Magenta (#e246c4) strictly to 'your turn' waiting states, and never tint Tara amber.
- Map the six Astra colourways exclusively to semantic agent effort levels (Mint low, Nova medium, Aurora high, Cosmo xhigh, Sol max, Rosé ultra) and never use them as arbitrary decoration.
- Keep Tara absent from screen-shared feeds, active teleprompter reading text, and critical red error states where plain SF Pro text must carry the signal alone.
- Never flatten Tara into hard-stroked vector clip-art or trap her inside circular badges; her jelly-glass rim always sits directly on Night Canvas, hardware black, or liquid glass.

## Motion

- Keep Tara completely still at least 90% of the time; never loop idle floating, breathing, or pulsing animations that pull eyes away from code.
- Blink once every 5 to 8 seconds with a clean scaleY close-and-open under 140ms on cubic-bezier(0.23, 1, 0.32, 1), and keep her eyes completely still when macOS Reduce Motion is enabled.
- Animate only transform and opacity on cubic-bezier(0.23, 1, 0.32, 1), keeping state transitions at or below 200ms and entrances at or below 280ms.
- Reserve playful physics exclusively for the signature Notch-Drop squash as Tara drops out of the hardware bezel, and never bounce, spin, wave, or shake her for alerts.

## Scenes

- Collapsed MacBook hardware notch: Sits at 18 px inside the pure-black bezel in the active Astra effort colourway while local agents run, shifting quietly to Turn Magenta (#e246c4) the instant an approval waits.
- Expanded Agents inbox and memory panel (⌃⌥K): Arrives with one 280ms Notch-Drop squash as a 36 px Memory Avatar beside local Markdown answers and calendar context, staying still while the developer jumps straight to the terminal.
- starnotch.app Night Sky Stage hero: Rests at 180 px above the hardware-black notch preview against the cobalt, magenta, and cyan nebula backdrop finished with film grain, anchoring the brand once before stepping back for liquid glass product cards.
