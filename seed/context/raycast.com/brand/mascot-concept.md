# Kip: mascot concept for Raycast

Kip is born from the physical keycap at the heart of a keyboard-first launcher, sculpted with the concave dish of a sculpted switch and lit from within by the same translucent Raycast Red glow as the shard mark and hero light streaks. Named for the crisp snap of a keystroke, Kip turns Raycast's tactile hardware craft and dark-mode obsidian command bar into a single quiet companion built for speed rather than chatter.

## Anatomy

- Silhouette: A compact, slightly tapered translucent keycap shell wider at the base than the crown, topped with a gentle concave scoop that forms two soft upper corners and supported by two rounded twin switch-stem feet; Kip has no arms, hands, tail, or external attachments.
- Face: An inset horizontal pill-shaped glossy obsidian visor housing two vertical pill-shaped glowing white cursor eyes. Kip never gets a mouth, nose, eyebrows, pupils, blush, or human facial features—every expression is carried solely by eye height, spacing, tilt, and shell stance.
- Proportions: Roughly a 5:6 width-to-height silhouette where the keycap body occupies four-fifths of the total height and the two stubby feet take the bottom fifth; the visor sits just above vertical center across half the shell's width, framing two evenly spaced vertical bar eyes at a 1:2.5 width-to-height ratio.
- Colors: Translucent Raycast Red (#ff6363) forms the backlit glossy shell and soft ambient edge glow; Obsidian Base (#07080a) fills the recessed glossy visor and default canvas; Pure White (#ffffff) illuminates the emissive cursor eyes and crisp top-left specular highlights; Carbon Frame (#1b1c1e) is used only for subtle grounded shadows when Kip rests on UI surfaces.

## Forms

- **Glyph** (16 to 24 px): Act as an unmistakable inline micro-mark for AI Agent attribution, CLI tool output, and system status badges.
- **Avatar** (32 to 48 px): Serve as the compact conversational anchor inside Quick AI, AI Chat threads, and changelog callouts.
- **Spot** (64 to 128 px): Bring quiet warmth and craft to empty states, first-run shortcut onboarding, and completed workflow moments.
- **Hero** (160 to 320 px): Anchor flagship product launches, major Raycast release pages, and 404 recovery screens with full backlit 3D lighting.

## States

- **Primed**: Default idle presence when Raycast is ready for a shortcut or awaiting a prompt.. Shell stands square and upright with full-height vertical white cursor eyes centered in the obsidian visor and a steady, subtle #ff6363 rim glow. (mascot/states/1-primed.png)
- **Executing**: A command, script, or AI extension action is actively running in real time.. Shell compresses downward by 3 px as if pressed like a mechanical keycap while both cursor eyes shift slightly right and brighten with crisp intensity. (mascot/states/2-executing.png)
- **Done**: A multi-step workflow, onboarding milestone, or installation completes cleanly.. Shell rebounds sharply to full height with a tiny upward lift and both white cursor eyes arch gently at their top edges into soft upward crescents. (mascot/states/3-done.png)
- **Thinking**: Quick AI or an AI Agent is reasoning across extensions and local project files.. Shell tilts 3 degrees to the left while the two cursor eyes narrow slightly and alternate a subtle pulse in brightness like a quiet terminal caret. (mascot/states/4-thinking.png)
- **Blocked**: A script fails, an API connection drops, or a required permission stops execution.. Backlit shell glow dims by 30 percent, body settles flat on both feet, and the cursor eyes shorten into two flat, low horizontal dashes. (mascot/states/5-blocked.png)
- **Idle**: An empty state or sandbox view remains untouched for an extended pause.. Shell relaxes into a soft low glow against #07080a and both vertical cursor eyes close to thin 2 px horizontal slits sitting low inside the visor. (mascot/states/6-idle.png)

## Rules

- Show at most one Kip per screen or viewport; never duplicate Kip into crowds, grids, or decorative wallpaper patterns.
- Respect strict minimum sizes: 16 px for the flat Glyph form and 64 px for the lit 3D Spot render so the twin cursor eyes stay legible.
- Never place Kip behind, overlapping, or competing with typography, command lists, or inverted #e6e6e6 primary CTAs, maintaining at least 24 px of clear dark margin around the silhouette.
- Kip exclusively owns translucent Raycast Red (#ff6363), Obsidian Base (#07080a), and Pure White (#ffffff); never recolor the shell for third-party extensions, seasonal themes, or dark-mode alternatives.
- Keep Kip completely out of Root Search results, preference tables, billing screens, enterprise security documentation, and raw error stack traces where speed and clarity take priority.
- Never dress Kip in clothing, holiday hats, props, or speech bubbles; Kip is a precision hardware object whose posture communicates without chatter.

## Motion

- Keep Kip at complete visual rest at least 85% of the time on screen so peripheral motion never interrupts keyboard focus.
- Drive every state change with Raycast's mechanical cubic-bezier(0.23, 1, 0.32, 1) curve in 200 to 300 ms so movement decelerates cleanly like a tactile keystroke with zero bouncy overshoot.
- Trigger an understated blink every 4 to 7 seconds by collapsing both white cursor eyes into a 2 px horizontal slit and snapping back to full height within 120 ms.
- Never float aimlessly, squash-and-stretch like rubber, spin continuously, or mime gestures with phantom limbs; physical motion is limited to a 2 to 4 px vertical key-press travel or a subtle 3-degree tilt.

## Scenes

- First-run onboarding and empty extension views: Rests at 96 px in Spot form centered on #07080a in the Primed state, giving a single 200 ms key-press depression into Done the moment the user executes their first shortcut.
- Quick AI and AI Chat thread headers: Sits at 32 px in Avatar form beside active assistant workflows, shifting cleanly from Thinking to Done as multi-step extension tasks complete.
- 404 pages and flagship Raycast release headers: Appears at 240 px in Hero form emerging out of a diagonal #ff6363-to-#07080a light streak, angled slightly toward the primary keyboard action without any speech bubble or filler copy.
