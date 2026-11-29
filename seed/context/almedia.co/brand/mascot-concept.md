# Lio: mascot concept for Almedia

Lio is built directly from the three slanted wave primitives of the Almedia mark—recasting the tall lobe as an upright momentum crest, the center lobe as a forward-leaning runner, and the trailing dot as a detached Steel Blue reward orb. That three-part anatomy makes the character unmistakably Almedia's: every stride visually links user action to a measurable reward without adding a single decorative flourish.

## Anatomy

- Silhouette: A compact, armless, teardrop-bodied sprinter leaning 15 degrees forward into a short two-lobe stride, backed by a tall sweeping dorsal crest that rises above the crown and paired with a detached circular orb hovering behind the trailing heel.
- Face: Two vertical pill-shaped cutouts tilted parallel to the body's forward lean; Lio never gets a mouth, nose, eyebrows, pupils, blush, lashes, outlines, or floating sweat drops.
- Proportions: The dorsal crest extends roughly 45% taller than the rounded torso dome, the two stride lobes span the full width of the base with a crisp diagonal separation, the twin pill eyes sit in the upper-front quadrant at about a 1:2.2 width-to-height ratio, and the detached trailing orb measures roughly 20% of the body width separated by a gap equal to half its own radius.
- Colors: Electric Blue (#0021f3) fills the primary body, crest, and stride lobes; a flat, hard-edged step toward Deep Navy (#0c2a4b) defines only the two structural fold planes behind the crest and inner leg; Pure White (#ffffff) fills the pill eyes; and Steel Blue (#739ac2) fills the detached reward orb. On Deep Navy (#0c2a4b) or Electric Blue (#0021f3) backgrounds, Lio switches to a Pure White (#ffffff) silhouette with Deep Navy (#0c2a4b) eyes and a Steel Blue (#739ac2) orb.

## Forms

- **Signal** (16 to 24 px): Act as a micro status indicator in favicons, system notifications, and campaign webhook alerts where full anatomy would blur.
- **Avatar** (32 to 48 px): Identify automated Almedia platform guidance inside onboarding checklists, SDK setup tooltips, and support threads.
- **Companion** (72 to 128 px): Anchor empty dashboard states, MaxROAS launch confirmations, and recovery pages with a single clear state cue.
- **Spotlight** (160 to 320 px): Serve as the lone editorial illustration on B2B case-study cover cards, conference signage, and annual benchmark reports.

## States

- **Ready**: Default resting state on onboarding headers, help drawers, and sign-off panels.. Body holds its signature 15-degree forward lean on an even stride, both white pill eyes stay upright and open, and the Steel Blue orb hovers steady at lower-back height. (mascot/states/1-ready.png)
- **Tracking**: Syncing postback events, calculating D30 ROAS forecasts, or verifying a Link SDK handshake.. Body pitches 5 degrees further forward, eyes shift slightly right-to-left along the stride axis in a narrowed pill proportion, and the Steel Blue orb draws closer to the dorsal crest. (mascot/states/2-tracking.png)
- **Converted**: A campaign goes live, a milestone payout threshold clears, or an integration check passes.. Dorsal crest lifts slightly upright, the front stride lobe steps forward with crisp ground clearance, both eyes compress vertically by 15% into bright focused pills, and the Steel Blue orb rises above the mid-back line. (mascot/states/3-converted.png)
- **Focused**: An advertiser view has no active offers yet or waits for a studio to configure a custom reward funnel.. Stride settles to a planted stance at a gentler 8-degree lean, both pill eyes tilt subtly downward toward the adjacent CTA area, and the Steel Blue orb sits low and still behind the heel. (mascot/states/4-focused.png)
- **Alert**: A campaign hits its daily cap, a tracking postback fails, or a compliance check needs attention.. Torso pulls back to nearly vertical, eyes shorten into taut rounded-square blocks centered higher on the brow, and the Steel Blue orb snaps up beside the crest tip to signal an interruption. (mascot/states/5-alert.png)
- **Paused**: A campaign is manually paused, a scheduled maintenance window is active, or an account is offline.. Lean relaxes toward neutral, stride lobes tuck close together, eyes narrow to thin horizontal white pills, and the Steel Blue orb rests low beside the base. (mascot/states/6-paused.png)

## Rules

- Limit Lio to one appearance per viewport and never repeat the character across sibling cards, table rows, or checklist items.
- Never render the full-anatomy figure below 32 px; between 16 px and 24 px, use only the simplified Signal silhouette without interior fold shadows.
- Maintain clear space around Lio equal to at least twice the diameter of the Steel Blue orb on all sides, and never overlap typography, KPI figures, or chart lines.
- Because Electric Blue (#0021f3) is strictly reserved for primary pill CTAs and brand marks, never place Lio directly beside a primary CTA button; give them separate structural zones or use the Pure White knockout on Deep Navy (#0c2a4b) band
- Never place Lio inside live ROAS graphs, billing invoices, GDPR/compliance disclosures, or legal footers where pure data authority must remain unchallenged.
- Never use Lio as a substitute for the Almedia wave logo mark in navigation bars, lockups, or co-branded partner headers.
- Keep Lio flat and unstyled: no drop shadows, gradients, glassmorphism, outlines, clothing, props, or speech bubbles.

## Motion

- Lio remains completely at rest at least 90% of the time on screen; motion occurs only on state transitions or a rare subtle blink.
- All pose shifts, lean adjustments, and orb repositions use Almedia's CSS ease curve over 200 ms for micro states and 250 ms for full state changes.
- When idle in Companion or Spotlight sizes, limit autonomous motion to a single crisp 200 ms eye blink every 6 to 9 seconds while the body stays anchored.
- Never apply cartoon squash-and-stretch, elastic overshoot, rubbery bounce loops, continuous floating bob, or frantic waving.

## Scenes

- Almedia Advertiser Dashboard — First Campaign Empty State: Lio appears at Companion size (96 px) in the Focused state on a Pure White (#ffffff) 24 px-radius card above a single Daimito Expanded headline and one pill CTA, guiding a UA manager to launch their first rewarded funnel.
- Link SDK Integration & Postback Verification Modal: Lio transitions from Tracking to Converted in a single 250 ms ease shift the moment test events validate, confirming the studio is ready to monetize without interrupting the confirmation metrics.
- Developer Documentation 404 & Broken Route Recovery: Lio holds the Alert state at 88 px on a Warm Alabaster (#f0efe9) surface beside a direct, zero-fluff path back to API endpoints and campaign setup guides.
- B2B Trade Show Booths & Benchmark Report Colophon: Lio anchors the closing Deep Navy (#0c2a4b) band in its Pure White knockout Spotlight form with the Steel Blue orb intact, giving mobile game studios a memorable visual sign-off after dense LTV and ROAS tables.
