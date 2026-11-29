# Sami: mascot concept for SATE

Sami steps straight off SATE's matte-black 0.33 L bottle labels, turning the brand's raw white stick-figure logo mark into a sculptural matte companion while echoing the sound of Secco and Mate in one clipped name. Built from zero ornament and maximum contrast, the figure belongs to four Karlsruhe students running a scene-first drink rather than a polished beverage conglomerate.

## Anatomy

- Silhouette: An oversized smooth spherical head set directly onto a slim, tubular stick-figure torso with gently curved arms and splayed inverted-V legs ending in rounded hemispherical tips; no neck joint, fingers, feet, or garments.
- Face: Strictly two parallel vertical pill-shaped capsules embossed slightly off the matte sphere at mid-face; never gets a mouth, nose, eyebrows, pupils, blush, or tears.
- Proportions: Head height equals roughly half of the figure's full standing height (1:1 head-to-body ratio), with uniform limb thickness at roughly one-sixth of the head diameter so the posture stays legible from map pins up to club posters.
- Colors: Rendered in matte Chalk White (#ffffff) with soft Silver Mist (#e5e5e5) volumetric falloff and Night Base (#0a0a0b) to Club Surface (#141416) eye capsules, placed exclusively on #0a0a0b or #141416 grounds so golden bottle photography remains the only chromatic accent.

## Forms

- **Pin** (16 to 32 px): Marks stocked bars, clubs, and Spätis on the Store Finder map and anchors tiny UI badges using only the flat 2D head-and-eyes mark.
- **Sticker** (48 to 96 px): Stamps full-body 2D white line art onto physical bottle labels, fridge decals, packaging tape, and compact inline empty states.
- **Counterpart** (120 to 240 px): Delivers a single tactile 3D matte render inside high-contrast UI cards for age checks, store-finder misses, and B2B confirmation screens.
- **Stage** (280 to 480 px): Holds the spotlight on city launch announcements, weekly club-list posters, and festival banners where product photography is absent.

## States

- **Standby**: Default resting state on footer sign-offs, idle cards, and secondary informational pages.. Head level and centered, eyes vertical and evenly spaced, both arms hanging smoothly along a relaxed downward arc, and legs planted in a narrow inverted V. (mascot/states/1-standby.png)
- **Arrive**: Greeting visitors on city launch visuals, new stockist announcements, or first-time Store Finder loads.. Head tilted 6 degrees toward the raised arm, eyes upright and calm, left arm curving smoothly upward in a single casual wave while the right arm hangs loose. (mascot/states/2-arrive.png)
- **Pour**: Confirming a completed shop order, cart addition, or submitted hospitality partner inquiry.. Head dipped 6 degrees forward, eyes positioned slightly lower on the sphere, and both tubular arms angled inward at torso height to cradle one chilled 0.33 L SATE bottle. (mascot/states/3-pour.png)
- **Scan**: Waiting on geolocation or displaying a no-stockist-yet postcode inside the Store Finder.. Head rotated 12 degrees to one side, eyes shifted toward the leading edge of the sphere, right arm arched flat across the upper brow line in a crisp lookout gesture while legs stay steady. (mascot/states/4-scan.png)
- **Pause**: Appearing on the 16+ age-verification prompt, sold-out stock notices, or temporary service stops.. Head perfectly upright with zero tilt, eyes compressed vertically by 20 percent for quiet composure, and both arms angled calmly downward and slightly clear of the torso. (mascot/states/5-pause.png)
- **Bounce**: Flagging fresh weekend techno and culture calendar drops or a newly added club partner.. Figure lifted subtly off baseline with legs angled 10 degrees tighter beneath the torso, head cocked 10 degrees sideways, and one arm raised cleanly in an understated nod. (mascot/states/6-bounce.png)

## Rules

- Show at most one Sami per viewport or printed spread; never tile, duplicate, or build crowds out of the character.
- Respect minimum legibility thresholds: 16 px for the 2D Pin, 48 px for the 2D Sticker, and 120 px for 3D renders so the capsule eyes never merge.
- Never place Sami behind text, overlapping headlines, inside pill buttons, or touching mandatory 16+ alcohol and caffeine disclosures; maintain clear padding of at least half a head width on all sides.
- Keep Sami strictly monochrome in Chalk White (#ffffff) and Silver Mist (#e5e5e5) on dark #0a0a0b or #141416 surfaces—never apply neon glows, colored fills, duotone tints, or drop shadows.
- Keep Sami completely away from hero chilled-bottle photography, checkout payment fields, and formal B2B wholesale pricing or invoice documents.
- Never add clothing, seasonal costumes, sunglasses, DJ gear, or speech bubbles; the single permitted prop across the entire system is an unstyled 0.33 L SATE bottle in the Pour state.

## Motion

- Keep Sami completely still at least 85% of the time, animating only to mark a real UI state transition or quiet initial entrance.
- Drive all head tilts, arm raises, and state switches with the brand's standard cubic-bezier(0.4, 0, 0.2, 1) easing at 150 to 200 ms so movement matches the crisp snap of interface controls.
- Blink sparingly once every 6 to 9 seconds by scaling both capsule eyes symmetrically down to 15% height and back over 150 ms; never wink or animate one eye independently.
- Never loop idle bouncing, continuous waving, rubbery squash-and-stretch physics, or horizontal scrolling—the 28-second linear marquee belongs exclusively to uppercase type and four-point stars.

## Scenes

- Store Finder Map & Empty Postcode Card: Pin marks verified bars, clubs, and Spätis across Karlsruhe, Heilbronn, Munich, and Berlin; when a searched area has no stockist yet, a 3D Counterpart in the Scan state sits inside a #141416 24px-rounded card inviting users to nominate their local spot.
- B2B 'Partner werden' Confirmation: Once a bar, Späti, or club submits a wholesale inquiry, Counterpart switches to the Pour state beside a single plain sentence confirming the Karlsruhe founders received the request.
- Weekly Techno & Club Culture Drop: On the curated weekend event poster and social drop, Stage appears in the Arrive or Bounce state anchored cleanly on Night Base (#0a0a0b) next to tight Space Grotesk dates with zero promotional clutter.
- 16+ Age Verification Modal: Counterpart stands calmly in the Pause state above the plain German confirmation copy and inverted Chalk White pill button, keeping the legal checkpoint direct and unpretentious.
