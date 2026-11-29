# Gradium: brand guideline

Version 1.2. Follow it for anything Gradium shows to the outside world.

## Core

- Claim: "Gradium builds the technological backbone, models and infrastructure, to support all voice applications."
- Idea: Foundational voice AI that delivers ~50ms time-to-first-audio without trading away pronunciation accuracy, expressivity, or European data residency.
- Register: between acoustic research lab and live studio hardware. It takes empirical discipline and measured proof from an acoustic research lab, paired with the tactile immediacy and dark-surface focus of live studio hardware.

- **Immediacy**: Natural conversation breaks the moment latency becomes perceptible, so first-audio speed is treated as a core product constraint. Interactive frosted-glass audio players placed front-and-center in the hero and UI transitions locked to 150ms and 300ms.
- **Precision**: Real-world voice agents succeed on edge cases like 8 kHz phone audio, email addresses, and alphanumeric tracking strings rather than curated demos. 1px #37383a hairline framing, strict 4px spatial rhythm, and IBM Plex Mono reserved for exact endpoints, timestamps, and model IDs.
- **Candor**: Developers trust systems whose engineering trade-offs, benchmarks, and evaluation conditions are stated plainly. Direct peer-to-peer copy with zero exclamation marks, named public benchmarks, and transparent latency-versus-accuracy reporting.
- **Rigour**: Frontier neural audio research only matters once it runs reliably at production scale in the cloud or on-device. Restrained dark #121314 canvases that keep focus on live product utility and head-to-head benchmark plots instead of decorative hype.

- A 3D spectral point-cloud ribbon suspended in dark acoustic space, turning invisible speech frequencies into kinetic geometry.
- Frosted control-room glass layered over a live signal, keeping real-time voice controls legible above shifting audio energy.
- Sub-50ms audio packets streaming continuously across a wire with zero dead air between human turn and machine response.
- A precision studio console in a darkened room where only active states, waveforms, and measured readouts illuminate.

Verdict: The core identity is sharp and credible: pairing a deep #121314 canvas, kinetic multi-colored point-cloud art, frosted live audio players, and disciplined 150ms/300ms transitions gives Gradium immediate distinction from generic AI SaaS. The identity drifts in execution where unregistered near-black grays, pure white leaks, and off-grid corner radii creep into banners and components. Fixing the semantic h1 pixel-tracking conflict and enforcing IBM Plex Sans on body text will lock the visual system to the same engineering precision as the voice copy.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Deep Ink `#121314` | Serves as the primary dark page canvas and default negative space across all digital surfaces. |  | #121314 | Never substitute pure black or near-black gray overrides.; Never pair directly with #37383a for readable text. |
| Slate Cell `#1d1e21` | Defines elevated dark UI containers and acts as the primary dark ink on light fills and badges. | #1d1e21 | #1d1e21 | Never use as the full-page base canvas in place of #121314.; Never set dark text in pure black when #1d1e21 is required. |
| Bright Alabaster `#f2f2f2` | Carries primary foreground typography on dark grounds and forms high-contrast light button, play-control, and announcement-bar fills. |  | #f2f2f2 | Never replace with pure white overrides.; Never use as foreground text on light surfaces. |
| Muted Ash `#7e7e7e` | Sets secondary copy, inactive player tabs, timestamps, the resting wordmark, and subdued lead words in two-tone display headlines. |  | #7e7e7e | Never use for small body text on #f2f2f2 light fills where contrast fails.; Never apply to active primary CTAs. |
| Hairline Graphite `#37383a` | Draws 1px structural hairline borders around frosted audio players, text areas, cards, and dropdown controls. |  | #37383a | Never use for readable body copy or labels.; Never thicken beyond 1px on standard UI frames. |
| Ice Blue `#aed2ff` | Highlights primary product feature blocks, signature cool accents, and lead data series on dark surfaces. |  | #aed2ff | Never use as foreground text on #f2f2f2 surfaces.; Never flood full page backgrounds with Ice Blue. |
| Signal Violet `#d895ff` | Provides the secondary spectral accent for voice-model highlights and comparative data plots on dark surfaces. |  | #d895ff | Never use for body prose or standard navigation links.; Never pair with #aed2ff in UI button gradients. |
| Acid Lime `#daff52` | Marks compact high-visibility launch and status pills such as top-bar NEW badges, always paired with #1d1e21 ink. | #daff52 | #daff52 | Never apply to body text, headlines, or large page canvases.; Never pair with #f2f2f2 text. |

Ratio on a typical screen: Deep Ink (#121314) 62%, Slate Cell (#1d1e21) and Hairline Graphite (#37383a) 16%, Bright Alabaster (#f2f2f2) 10%, Muted Ash (#7e7e7e) 7%, Ice Blue (#aed2ff) and Signal Violet (#d895ff) 4%, Acid Lime (#daff52) 1%.
- Never: Pure white or pure black fills replacing #f2f2f2, #121314, or #1d1e21.
- Never: Unregistered intermediate dark grays drifting between #121314 and #1d1e21.
- Never: Acid Lime (#daff52) applied to body copy, full banners, or primary navigation buttons.
- Never: Multi-stop CSS gradients on buttons, cards, or display typography.
- Never: Heavy opaque drop shadows used in place of 1px #37383a hairline borders.

## Type

- favorit (display): Delivers tight, architectural neo-grotesque geometry for oversized display statements, section headings, and crisp interactive button labels.
- IBM Plex Sans (body): Provides engineered legibility and neutral authority for technical documentation, editorial copy, and audio player interfaces.
- IBM Plex Mono (mono): Anchors code snippets, WebSocket endpoints, model identifiers, timestamps, and measured latency figures in unmistakable tabular rhythm.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Display | 172px | 1 | 500 | Hero focal statements set in favorit at -0.035em relative tracking, layered behind interactive frosted demo players. |
| H1 | 56px | 1 | 400 | Primary page titles and section entry statements in favorit. |
| H2 | 44px | 1 | 400 | Major feature modules, benchmark sections, and product breakdowns in favorit. |
| H3 | 20px | 1 | 400 | Card titles, interactive player subheads, and structured callouts in favorit. |
| Body | 15px | 1.6 | 400 | Primary editorial prose, technical explanations, and live demo prompt text in IBM Plex Sans. |
| Small | 14px | 1.43 | 400 | Navigation links, interactive tab labels, dropdown controls, and UI helper copy in IBM Plex Sans or favorit buttons. |
| Caption | 12px | 1.33 | 400 | Audio timestamps, metadata labels, API parameter notes, and spaced +0.025em status pills in IBM Plex Sans or IBM Plex Mono. |

- Two-tone display emphasis: set contextual lead words in #7e7e7e and focal product nouns in #f2f2f2 within the same favorit display headline.
- Relative display tracking: apply -0.035em tracking on oversized display words rather than fixed pixel values so letter spacing scales cleanly across breakpoints.
- Monospace technical telemetry: set model names, latency metrics, audio sample rates, and playback timers in IBM Plex Mono.
- Compact uppercase status pills: set launch markers such as NEW at 12px with 0.025em tracking in #1d1e21 inside a #daff52 pill.
- Never: Never apply fixed pixel negative tracking (-6.08px) to headings below display scale.
- Never: Never let body text fall back to generic system sans-serif or stray secondary display families.
- Never: Never set multi-sentence editorial copy in favorit or hero headlines in IBM Plex Sans.
- Never: Never use exclamation marks, italics for hype, or all-caps shouting in headings.

## Form

- Grid: All layout rhythm snaps to a 4px base unit across an 8-step scale (4, 8, 12, 16, 24, 32, 48, 64px) with generous #121314 negative space framing focal controls.
- Radii: Compact tags and inline code badges 4px, Buttons, text inputs, and dropdown selectors 8px, Cards, frosted audio players, and modal containers 12px, Announcement pills, status badges, and circular play controls 9999px
- Shadow: Avoid heavy opaque drop shadows; establish depth through #1d1e21 surface stepping, translucent dark frosted glass with 12px to 24px backdrop blur, and 1px solid #37383a hairlines.
- Focus: Render a 2px solid #aed2ff focus ring with a 2px offset on dark #121314 and #1d1e21 surfaces, switching to #1d1e21 on #f2f2f2 fills, transitioning at 150ms.
- Snap every corner radius strictly to 4px, 8px, 12px, or 9999px; retire off-grid intermediate radii.
- Center interactive hero demo players as frosted dark glass cards (1px #37383a border, 12px radius) directly over display typography and 3D point-cloud art.
- Keep feature cards uncluttered with at least 32px internal padding, pairing a concise headline, single-sentence explanation, and direct control without bullet lists.
- Place the Gradium wordmark unboxed on #121314 in #7e7e7e or #f2f2f2 with clear space at least equal to the wordmark height.

## Motion

- standard `cubic-bezier(0.4, 0, 0.2, 1)`: Default easing for button hovers, focus rings, active tab underlines, and container state switches.
- decelerate `cubic-bezier(0, 0, 0.2, 1)`: Entering dropdown menus, newly revealed benchmark panels, and audio playback control states.
- fast 150 ms: Hover states, focus feedback, dropdown chevrons, and play/pause micro-interactions.
- base 300 ms: Audio mode tab transitions, panel expansions, and frosted overlay reveals.
- slow 500 ms: Section-level layout transitions and coordinated hero surface entrances.
- Keep all interactive UI feedback tight at 150ms to 300ms so controls echo sub-50ms real-time voice responsiveness.
- Allow 3D spectral point-cloud ribbons to drift smoothly behind frosted glass without shifting foreground layout coordinates.
- Never apply spring overshoot, bounce physics, or scroll-jacking to typography, navigation bars, or audio players.
- Honor prefers-reduced-motion by pausing background particle drift and reducing UI state changes to instant opacity updates.

## Voice

A principal audio systems engineer walking a peer through live latency numbers, failure modes, and architectural trade-offs with calm precision.

- Website: Direct second-person peer address focused on what developers can build, test, and measure immediately.
- Documentation and API: Second-person imperative with exact parameters, sample rates, and runnable integration steps.
- Benchmarks and Blog: First-person plural engineering voice ('we') stating hypotheses, evaluation conditions, and named competitor results.
- Enterprise and Regulated Industries: Plainspoken declarative prose detailing EU-pinned processing, data residency, and predictable on-device licensing.
- Lead every performance claim with concrete measured values and explicit test conditions, such as ~50ms first audio or 8 kHz phone audio.
- Explain accuracy-versus-latency trade-offs in crisp declarative sentences without hiding system limits.
- Name public benchmarks and competing models directly when substantiating comparisons.
- Use zero exclamation marks, marketing superlatives, or corporate preambles in product and technical copy.
- Pair model announcements with actionable developer entry points: live audio demos, WebSocket setup, or license terms.
- Never say: disruptive, revolutionary, game-changing, magical, synergy, superhuman, turnkey, effortless

- Hero subhead: "Real-time text-to-speech, transcription, and live translation streaming first audio in ~50ms without sacrificing pronunciation accuracy on hard cases."
- Benchmark takeaway: "On 8 kHz telephony audio, s2s-translate holds lower end-to-end latency than frontier speech baselines while keeping alphanumeric strings intact."
- API error message: "Stream rejected: 44.1 kHz input does not match the configured 16 kHz PCM session header. Resample audio or update the input_sample_rate field."
- Empty state in Voice Clone: "No custom voices created. Upload 10 seconds of clean speech to generate a voice ID for real-time WebSocket synthesis."
- On-device CTA: "Run Phonon locally under Apache 2.0 with fixed per-device licensing and zero cloud round-trip."

## Not us

- Not stock photography of people wearing headsets, glowing microphones, or generic flat sine-wave graphics.
- Not bright white consumer-SaaS dashboards or soft pastel marketing illustrations.
- Not vague AI hype, exclamation-mark enthusiasm, or unverified claims divorced from latency and audio benchmarks.
- Not heavy drop-shadowed cards, rainbow UI gradients, or bouncy slow animations.
- Not a black-box voice wrapper obscuring evaluation conditions, data residency, or engineering trade-offs.
