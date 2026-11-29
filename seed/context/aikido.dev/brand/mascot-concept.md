# Tori: mascot concept for Aikido Security

Tori is sculpted directly from Aikido Security's geometric emblem, turning its floating lintel bar and grounded arch into a compact sentinel named after both the Japanese torii gate and the aikido defender who neutralizes incoming force. Because the character is built straight from the company's own mark with zero decorative clutter, it unmistakably embodies Aikido's promise of autonomous security that intercepts real vulnerabilities while letting developers ship uninterrupted.

## Anatomy

- Silhouette: A thick, matte-sculpted inverted-U arch planted squarely on two wide, flat-bottomed pillars with a clean semicircular cutout between them, crowned by a detached horizontal pill bar floating directly overhead. It has no arms, hands, feet, tails, antennae, or carried tools.
- Face: Two raised vertical capsule eyes centered on the upper curve of the arch directly above the inner cutout. It never gets a mouth, eyebrows, pupils, eyelids, nose, blush, or comic symbols; every expression reads strictly through eye height, spacing, subtle tilt, and the floating bar's altitude and pitch.
- Proportions: Fits inside a balanced 1:1 bounding square where the matte arch occupies the lower 75% of the total height and the inner arch cutout rises to roughly 45% of the body height. The floating crown bar spans about 40% of the body width with a crisp 10% air gap above the arch, and each vertical eye pill holds a 2:1 height-to-width ratio.
- Colors: Matte Carbon Black (#111111) forms the sculpted arch body, Pure White (#ffffff) defines the two vertical capsule eyes, and Aiki Violet (#6551f3) owns the floating crown bar along with restrained ambient violet rim illumination along the outer curves on dark surfaces. Signal Green (#00c07d) is permitted solely on the floating crown bar in the Cleared state, and Slate Gray (#757575) only when Dormant.

## Forms

- **Micro-Badge** (16 to 24 px): Signifies autonomous agent authorship next to Geist Mono status pills, CLI scan summaries, and AutoFix pull request headers using a flat 2D geometric cut.
- **Inline Companion** (32 to 64 px): Anchors quiet dashboard empty states, scan-in-progress headers, and zero-finding confirmations without competing with code diffs or findings tables.
- **3D Studio Mark** (96 to 240 px): Delivers the tactile matte-and-violet character in onboarding modals, product release spotlights, and dark-bezel hero showcase frames.
- **Physical Totem** (25 to 90 mm physical): Translates the arch and detached-bar silhouette into matte vinyl desk figures, enamel pins, and woven patches for engineering teams and developer conferences.

## States

- **Grounded**: Continuous monitoring is healthy and running silently in the background with no active developer action required.. Both pillars sit square and level, vertical eye pills rest upright at full 2:1 height, and the Aiki Violet bar hovers perfectly horizontal at its standard air-gap height. (mascot/states/1-grounded.png)
- **Scanning**: A 30-second deterministic scan, whitebox AI pentest, or autonomous reasoning audit is actively inspecting code or cloud infrastructure.. Eyes tighten to 80% height and shift smoothly in measured horizontal steps left to right while the Aiki Violet bar pitches 3 degrees toward the direction of gaze. (mascot/states/2-scanning.png)
- **Focused**: Reachability analysis strips away false positives and locks onto a confirmed, exploitable vulnerability.. Eye pills compress vertically to 70% height and draw 10% closer together toward the centerline as the Aiki Violet bar drops halfway across the air gap, locking flat and still. (mascot/states/3-focused.png)
- **Deflecting**: AutoFix is generating a repository-aware pull request or runtime protection is actively neutralizing a live attack.. The arch body shifts weight 4 degrees onto one grounded pillar as if redirecting momentum, eye pills angle 5 degrees inward at their tops, and the Aiki Violet bar tilts 8 degrees off-horizontal. (mascot/states/4-deflecting.png)
- **Cleared**: An AutoFix PR merges, a critical issue is verified fixed, or a scan finishes with zero reachable threats.. Eye pills soften into compact 1.3:1 capsules lifted slightly higher on the arch while the floating bar rises 15% above resting height and shifts to Signal Green (#00c07d). (mascot/states/5-cleared.png)
- **Dormant**: A workspace is paused, repositories are disconnected, or an on-premises Aikido Machine awaits initial configuration.. Eyes flatten into thin horizontal 1:3 dashes at 50% opacity, the violet rim light turns off, and the floating bar settles closer to the crown in matte Slate Gray (#757575). (mascot/states/6-dormant.png)

## Rules

- Show at most one Tori per viewport or product view—never duplicate, tile, or stage multiple characters in a single scene.
- Never render Tori smaller than 16 px; below 32 px, switch strictly to the flat 2D vector silhouette with zero 3D shading or rim glow so the eyes and bar gap stay crisp.
- Never place Tori behind copy, overlapping code diffs, or inside active vulnerability lists where it could obstruct CVEs, severity scores, or remediation controls.
- Keep the arch body strictly Carbon Black (#111111) and the eyes Pure White (#ffffff); Aiki Violet (#6551f3) belongs exclusively to the floating crown bar and edge rim, shifting to Signal Green (#00c07d) only in the Cleared state.
- Keep Tori completely out of critical outage banners, raw error stack traces, flat-rate pricing tables, and federal compliance documentation where pure technical clarity takes priority.
- Never add props, costumes, keyboards, padlocks, shields, speech bubbles, or martial-arts headbands—the arch, eyes, and floating bar are the entire expressive system.

## Motion

- Tori spends at least 85% of its time completely still on both pillars, with zero constant idle bobbing, floating loops, or breathing cycles.
- Every state transition resolves in 300ms (200ms for Micro-Badge) using the brand's snappy-out deceleration (cubic-bezier(0.165, 0.84, 0.44, 1)), coming to a clean stop with zero bounce or overshoot.
- Blinking is sparse and unhurried: a single 200ms vertical eye-pill collapse once every 6 to 9 seconds while Grounded, never winks or double-blinks.
- Both pillars remain anchored to the baseline at all times; Tori never jumps, spins, squashes, stretches, or floats away from its stance.

## Scenes

- AutoFix Pull Request Header: A 20 px flat Micro-Badge Tori sits beside the Geist Mono aikido /autofix agent pill in GitHub or GitLab, shifting to its Cleared state once CI checks pass so engineers trust the automated fix at a glance.
- Initial 30-Second Repo Scan Modal: A 120 px 3D Studio Tori stands centered on a Carbon Black (#111111) canvas with subtle violet rim light, transitioning from Scanning to Focused as unreachable noise is filtered out in real time.
- Zero Reachable Findings Dashboard: A 48 px Inline Companion Tori holds its Cleared state with a Signal Green (#00c07d) crown bar above a single Newgrotesk line confirming zero reachable issues across /code and /cloud so teams get straight back to building.
