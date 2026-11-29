# Rado: mascot concept for Gradium

Rado is derived from Gradium's frosted dark-glass audio players and radial sound propagation, nesting three concentric shells that echo neural audio codec layers and the graduated steps inside the company's name. By replacing cliché microphone icons and decorative waveforms with a composed optical emitter built to answer in 50 milliseconds, the figure belongs unmistakably to an engineering-first voice infrastructure lab.

## Anatomy

- Silhouette: A symmetrical soft dome with a gently flattened base and generously rounded lower corners, built from three concentric translucent shells nested cleanly inside one another. It carries no limbs, antennae, ears, cables, or external attachments beyond its outer glass rim.
- Face: Two horizontal capsule eyes rest level in the upper-middle chamber above a single luminous circular acoustic core that holds one tiny offset signal spark. It never gets pupils, eyelids, eyebrows, a drawn mouth, a nose, cheeks, or cartoon outlines.
- Proportions: The outer dome occupies a 1:0.94 width-to-height footprint, stepping inward to a middle shell at 82% scale and an inner chamber at 64% scale. Each capsule eye spans 16% of total width at a 2.6:1 width-to-height ratio, spaced evenly above a circular core at 14% width that holds a signal spark one-quarter the core's diameter.
- Colors: Translucent shells layer Deep Ink (#121314) and Slate Cell (#1d1e21) with crisp specular rims in Hairline Graphite (#37383a) and Muted Ash (#7e7e7e). Capsule eyes stay Bright Alabaster (#f2f2f2), the central acoustic core illuminates in Ice Blue (#aed2ff), the pinpoint live spark owns Acid Lime (#daff52), and Signal Violet (#d895ff) enters only as a core tint during live translation.

## Forms

- **Glyph** (16 to 24 px): Act as a flat, high-legibility status mark for active voice endpoints in tabs, terminal headers, and connection pills.
- **Badge** (32 to 56 px): Identify Gradium's live voice agent inside frosted-glass demo players, SDK console headers, and developer profile frames.
- **Presence** (96 to 160 px): Serve as the live visual telemetry anchor in interactive voice playgrounds, latency test benches, and empty session states.
- **Specimen** (240 to 360 px): Provide a high-precision optical centerpiece exclusively for foundational model announcements, Phonon on-device launches, and conference title cards.

## States

- **Composed**: Default idle state while a session is connected and awaiting the next turn.. Both Bright Alabaster capsule eyes sit level and horizontal; the three shells hold even concentric spacing; the Ice Blue acoustic core glows softly at baseline diameter with the Acid Lime spark pinned at its upper-right quadrant. (mascot/states/1-composed.png)
- **Listening**: Capturing live user speech over WebSocket or 8 kHz telephony input.. Capsule eyes open vertically by 25% into taller rounded pills and shift 2% upward; the outer shell contracts slightly inward toward the middle shell; the Ice Blue core tightens 10% while the Acid Lime spark centers cleanly inside it. (mascot/states/2-listening.png)
- **Speaking**: Streaming the first audio chunk and delivering active TTS output.. Capsule eyes hold steady horizontal alignment to signal composure; the Ice Blue core expands 20% with a subtle soft halo and modulates smoothly with output amplitude; the outer and middle shell rims brighten along the top arch. (mascot/states/3-speaking.png)
- **Translating**: Running real-time speech-to-speech translation across source and target languages.. The left capsule eye holds full Bright Alabaster luminance while the right alternates subtly in brightness with output phrasing; the central core shifts smoothly between Ice Blue (#aed2ff) and Signal Violet (#d895ff) while the Acid Lime spark orbits cleanly along the core's inner edge. (mascot/states/4-translating.png)
- **Confirmed**: API handshake succeeds, voice cloning completes, or a latency benchmark clears target.. Both capsule eyes thin slightly and lift gently at their outer edges by 4 degrees without curving into a cartoon arc; the Acid Lime spark flashes once at full saturation across the core center before returning to upper-right rest. (mascot/states/5-confirmed.png)
- **Fault**: Audio stream drops, WebSocket disconnects, or input format fails validation.. The Acid Lime spark switches off completely; the central core dims to Muted Ash (#7e7e7e) with zero glow; the capsule eyes flatten to thin 2px horizontal dashes and the nested shell rims drop to uniform Hairline Graphite (#37383a). (mascot/states/6-fault.png)

## Rules

- Limit Rado to a maximum of one instance per viewport so it behaves like an instrument indicator rather than decorative wallpaper.
- Never render the full three-shell frosted glass artwork below 32 px; drop strictly to the simplified single-shell Glyph form between 16 px and 24 px, and never display Rado below 16 px.
- Never place Rado behind or overlapping typography, code blocks, API keys, or waveform controls; maintain clear dark margin equal to at least half its width.
- Reserve Acid Lime (#daff52) exclusively for Rado's single pinpoint live-signal spark inside the acoustic core; never tint the eyes, rims, or glass shells in Acid Lime.
- Anchor Rado exclusively on Deep Ink (#121314) or frosted Slate Cell (#1d1e21) dark surfaces with 1px Hairline Graphite (#37383a) framing; on light documentation cards, seat Rado inside a dark circular or 12px-radius container rather than fl
- Keep Rado completely out of benchmark comparison plots, pricing grids, legal or EU data residency documentation, and stack-trace error logs where evidence and plain data must stand alone.

## Motion

- Keep Rado completely still for 85% to 90% of idle screen time so its stillness communicates calm readiness and makes micro-responses feel immediate.
- Execute blinks as a rare, crisp 150ms vertical compression of both capsule eyes to a 2px Bright Alabaster line every 7 to 12 seconds, never paired with head tilts or winking.
- Drive every state switch with Gradium's standard cubic-bezier(0.4, 0, 0.2, 1) easing at 150ms for eye and spark feedback and 300ms for concentric shell adjustments, using cubic-bezier(0, 0, 0.2, 1) over 500ms only when settling back from Sp
- Never apply cartoon squash-and-stretch, elastic overshoots, continuous idle bobbing, spinning, or floating trajectories; Rado stays optically grounded on its axis like precision lab hardware.

## Scenes

- Hero interactive voice playground player: Rado sits at 96 px inside the frosted-glass player header on the left of the live latency counter, shifting within 150ms from Composed to Listening and Speaking as a developer tests hard-case tracking numbers or interrupts the agent mid-sentence.
- Phonon on-device TTS quickstart empty state: Before the local audio engine initializes in the browser or CLI demo, Rado appears in Presence form in Composed state above a single IBM Plex Mono command, firing its Confirmed state the instant offline inference loads with zero network calls.
- Model release note header card: For a major TTS or s2s-translate release, Rado appears once in Specimen form emerging from Deep Ink negative space next to a compact Acid Lime NEW pill, holding the Translating state to preview dual-language real-time voice output.
