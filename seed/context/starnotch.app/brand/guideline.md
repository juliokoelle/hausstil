# Starnotch: brand guideline

Version 1.8. Follow it for anything Starnotch shows to the outside world.

## Core

- Claim: "Know the moment an agent needs you."
- Idea: Starnotch turns the MacBook hardware notch into a calm, local-first control strip and personal memory layer for developers running AI coding agents.
- Register: between hardware-native craft and developer speed. Combines hardware-native integration, liquid-glass craft and typographic restraint with dark-first developer speed, strict hierarchy and a zero-hype engineering voice.

- **Subtraction**: Every visual element and tool must earn its place through live utility or intentional brand presence, or be removed. Extra tools stay switched off until enabled, surfaces rely on dark neutrals with one Nova accent, and copy strips out filler and decoration.
- **Precision**: Software should feel as engineered and native as the MacBook hardware bezel it inhabits. Pure black hardware notch across themes, native SF Pro and SF Mono typography with tight tracking, and brisk sub-200ms motion.
- **Sovereignty**: Developers own their context, transcripts, and memory on their own machine without accounts or silent telemetry. Apache 2 open-source code, plain Markdown captures, on-Mac voice recognition, and notch chrome hidden from screen sharing.
- **Calm**: Interruptions surface only when human judgment is actually required, never as ambient visual noise. No amber warnings in the notch, Turn Magenta reserved strictly for 'your turn' states, and quiet declarative language.

- A star resting inside the dark top bezel of a laptop, quiet in peripheral vision until its light shifts to call you back.
- Optical dark glass set over a deep night sky, where subtle film grain and star dust give software tactile depth without clutter.
- A studio control strip clipped to the edge of your display, uniting active coding agents, calendar, and local memory at a glance.
- Translucent blown jelly-glass catching a violet rim light—alive and approachable without slipping into cartoon illustration.

Verdict: The v2 direction is sharp and ownable: pairing the jelly-glass Nova Tara mark with the clean white SF Pro Display wordmark over a grained night sky creates a memorable, hardware-native identity backed by clear positioning. However, the live site drifts badly from the spec—shipping retired v1 blue (#4c8dff) and amber (#e9a23b) tokens, fractured dark grays, 0.9s transitions, and fractional mockup radii—while the hero canvas leans heavily on ambient nebula glow that must hand off quickly to live notch utility so it does not read as generic dark-mode AI.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Nova Blue `#3050ff` | Core brand hue, start stop of the Nova Brand gradient, running-agent status, and medium-effort Astra indicator. | #3050ff | #3050ff | Never substitute retired v1 blues (#4c8dff, #2f6fea, #86b2ff).; Never flood full card surfaces or long body paragraphs with solid Nova Blue. |
| Nova Violet `#aa59ff` | End stop of the Nova Brand gradient and the luminous violet edge of Tara and the hardware notch aura. | #aa59ff | #aa59ff | Never use as a standalone semantic status color for running, waiting, or done.; Never pair with harsh unblended neon borders. |
| Turn Magenta `#e246c4` | Reserved strictly for 'your turn' states when an agent waits for human input, plus restrained secondary nebula glow. | #e246c4 | #e246c4 | Never use for primary marketing CTAs, decorative highlights, or non-waiting alerts.; Never replace Turn Magenta with amber or yellow in the notch. |
| Night Canvas `#030309` | Primary dark-first page canvas and base void beneath Night Sky Stage backdrops. |  | #030309 | Never fracture into near-duplicate dark backgrounds like #05060c or #060607.; Never paint Night Canvas blocks onto light mode, where the page canvas switches to #f6f6f9. |
| Night Surface `#0c0c14` | Default dark-mode card and container surface, stepping up to #14141e for raised surfaces. |  | #0c0c14 | Never stack Night Surface directly on Night Surface without an 8% white hairline or step to #14141e.; Never carry into light mode, where cards switch to #ffffff and #eff0f5. |
| Starlight Ink `#dcdce1` | Primary body copy ink on dark canvases, sitting one step below pure #ffffff display headings. |  | #dcdce1 | Never place on light grounds where body text must switch to #2a2a30.; Never drift into off-token grays like #f1f2f6. |
| Nebula Gray `#9d9dab` | Secondary metadata, timestamps, captions, scroll cues, and subdued descriptions on dark surfaces. |  | #9d9dab | Never use for primary headings or critical status copy.; Never place on light grounds where muted ink switches to #5d5e6c. |
| Mint Done `#27e7b3` | Completed agent or build status indicator and the low-effort Mint Astra colourway. |  | #27e7b3 | Never set as text directly on light backgrounds where it fails contrast.; Never use as a general brand accent outside completion or low-effort semantics. |

Ratio on a typical screen: Night Canvas & Night Surface (#030309, # 72%, Starlight Ink & Nebula Gray (#dcdce1, #9 18%, Nova Blue & Nova Violet (#3050ff, #aa59f 7%, Turn Magenta & Mint Done (#e246c4, #27e7 3%.
- Gradient Nova Brand: The single signature brand accent gradient (#3050ff to #aa59ff at 135deg) reserved for primary focal actions and Tara's Nova identity while neutrals carry all other chrome.
- Gradient Night Sky Stage: Full-bleed dark-mode hero and showcase backdrops layering cobalt, magenta, and cyan nebulae over deep night, always finished with star dust and film grain.
- Gradient Dark Liquid Glass: Translucent product cards and floating panels paired with backdrop-filter: blur(24px) saturate(1.4), 20px radius, and an inner 14%–20% white hairline ring.
- Never: Retired v1 live-site blues (#4c8dff, #2f6fea, #86b2ff).
- Never: Amber or yellow warning tokens (#e9a23b) anywhere in the notch.
- Never: Uncontrolled dark-gray drift (#05060c, #060607, #0f1118) outside canonical night surface steps.
- Never: Sterile, grainless gradients lacking film grain (0.22 screen on dark, 0.3 multiply on light).
- Never: Recoloring the MacBook hardware notch off pure black in light mode.
- Never: Using Turn Magenta (#e246c4) for anything other than 'your turn' waiting states or subtle stage nebula.

## Type

- SF Pro Display (heading): Native macOS optical display cut that holds tight negative tracking at 20px–64px with quiet product precision.
- SF Pro Text (body): Engineered for sustained reading clarity at 14px–16px on Retina displays without adding stylistic personality.
- SF Mono (mono): Tabular alignment for keyboard shortcuts (⌃⌥K, ⌃⌥A), counts, timestamps, and micro-labels.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Display | 64px | 1.04 | 500 | Hero headlines and centerpiece brand statements at -0.034em tracking in SF Pro Display. |
| H1 | 56px | 1.04 | 500 | Top-level page titles and primary narrative statements at -1.904px tracking in SF Pro Display. |
| H2 | 40px | 1.1 | 500 | Major feature section headings at -1.04px tracking in SF Pro Display. |
| H3 | 20px | 1.3 | 500 | Card titles, liquid glass panel headers, and tool group headings at -0.24px tracking in SF Pro Display. |
| Body | 16px | 1.5 | 400 | Default paragraph copy and feature explanations at 0px tracking in SF Pro Text. |
| Small | 14px | 1.43 | 400 | Secondary descriptions, notch list items, and compact control labels at 0px tracking in SF Pro Text. |
| Caption | 12px | 1.33 | 500 | Timestamps, metadata, keyboard shortcuts, and agent status micro-labels in SF Mono. |

- Step ink brightness for hierarchy: pure #ffffff for Display–H3, #dcdce1 Starlight Ink for Body, and #9d9dab Nebula Gray for Caption on dark grounds (#0b0b12, #2a2a30, #5d5e6c on light).
- Emphasize high numeric values through brighter white ink rather than colored alert badges.
- Set keyboard shortcuts (⌃⌥K, ⌃⌥A) in SF Mono at 12px–14px inside subtle 7px-radius keycap chips.
- Pair the medium-weight (500) SF Pro Display Starnotch wordmark directly beside the Nova Tara mark in #ffffff on dark or #0b0b12 on light with no border or badge.
- Never: Never style headings, labels, navigation, or buttons in ALL CAPS.
- Never: Never use font weights outside 400 and 500; avoid heavy bold (700+) and decorative italics.
- Never: Never allow fractional or sub-12px font sizes from scaled mockups to leak into page UI.
- Never: Never override the 16px root body size with oversized lead styles.

## Form

- Grid: 4px base unit stepping through 4, 8, 12, 16, 24, 32, 44, 52, and 64px inside a 1120px max container width with 24px gutters.
- Radii: Small chips, shortcuts, and inputs 7px, Compact controls and secondary buttons 10px, Standard cards and containers 14px, Liquid glass panels 20px, Primary pill CTAs 999px
- Shadow: Avoid heavy drop shadows on dark grounds; express elevation through surface steps (#030309 to #0c0c14 to #14141e), 8% white hairlines, inner 14%–20% white hairline rings on frosted liquid glass panels, and the violet aura (rgb(170 110 255 /
- Focus: 2px solid Nova Blue (#3050ff) outline with a 2px offset so keyboard focus remains unmistakable across both dark and light themes without shifting layout.
- Enforce a minimum 44px hit-target height on interactive controls and 54px on large primary pill buttons.
- Keep cards airy with at least 32px internal padding and strip every element that does not carry live information or intentional brand presence.
- Isolate scaled product preview mockups so their geometry never leaks fractional radii into global page components.
- Anchor product visuals around the pure-black MacBook notch and crisp liquid glass cards rather than stock photography.

## Motion

- ease-out `cubic-bezier(0.23, 1, 0.32, 1)`: Default curve for all UI state changes, pill interactions, and panel entrances; replaces legacy 0.22/0.36 easing.
- ease-in-out `cubic-bezier(0.65, 0, 0.35, 1)`: Symmetric state toggles and reversible layout transitions.
- press 120 ms: Active button, chip, and shortcut press feedback.
- ui 160 ms: Pill hover states, tab switches, and compact notch control updates.
- interface-max 200 ms: Hard ceiling for all standard UI transitions.
- enter 280 ms: Hard ceiling for liquid glass panel and notch expansion entrances.
- Animate only transform and opacity; eliminate legacy 300ms–900ms transitions from non-ambient UI.
- Reserve playful squash-and-stretch physics strictly for Tara's signature Notch-Drop; keep all other chrome crisp and restrained.
- Keep Tara's eyes completely still and fall back to opacity-only transitions whenever Reduce Motion is enabled.

## Voice

A calm senior macOS engineer sitting beside you—direct, concrete, protective of your attention, and allergic to hype.

- Website: Direct second person ('you', 'your MacBook's notch'), declarative and concrete.
- Notch UI & Agents Inbox: Minimal literal status terms ('your turn', 'running', 'done') with zero conversational padding.
- Docs & Changelogs: Plain engineering facts naming exact tools, shortcuts, file paths, and local-first defaults.
- Write short, declarative sentences; keep card subcopy to a single sentence of 12 words or fewer.
- Lead with the exact moment of utility—what waits for you, which shortcut opens it (⌃⌥K, ⌃⌥A), or what stays local.
- Name supported agents and tools explicitly (Claude Code, Codex, Cursor, Copilot CLI, Gemini CLI, opencode, Obsidian, Apple Notes).
- State privacy and permissions plainly, specifying what stays on this Mac and what remains off by default.
- Use grounded, literal verbs and exact numbers instead of adjectives or bullet-point bloat.
- Never say: revolutionize, supercharge, game-changing, seamless, AI magic, exclamation marks (!), emoji decoration, ALL CAPS labels

- Hero headline: "Know the moment an agent needs you."
- Product summary: "A calm control strip in your MacBook's notch for Claude Code, Codex and four more coding agents."
- Privacy statement: "No account, no telemetry. Never reads passwords or cookies. Hidden from screen sharing."
- File permission note: "The file is only read, never moved."
- Status color changelog: "No more amber in the notch. What waits for you shows in Tara's colour, a high value in brighter text, and only a critical state is red."
- Agent disconnect error: "Codex stopped responding in Terminal tab 2. Open the tab to inspect the last command."

## Not us

- Not playful-cheap mascot tech: Tara is translucent jelly-glass with calm vertical eyes, never flat clip-art, cartoon outlines, or cutesy quips.
- Not noisy alert software: no amber notch warnings, no pulsing badge spam, and no exclamation-mark urgency.
- Not cloud-first SaaS: no accounts, no telemetry, and no opaque sync—captures live in plain Markdown on your Mac.
- Not generic cyberpunk AI: no rainbow neon glows, no grainless plastic gradients, and no claims about revolutionizing workflows.
- Not a cluttered menubar utility: every extra tool stays switched off until you enable it, governed strictly by subtraction.
