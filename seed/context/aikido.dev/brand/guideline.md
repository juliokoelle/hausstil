# Aikido Security: brand guideline

Version 1.2. Follow it for anything Aikido Security shows to the outside world.

## Core

- Claim: "Continuous, autonomous security that gets developers back to building."
- Idea: Security should understand your code, cloud, and runtime automatically, filter out the noise, and ship verified pull requests so engineers never lose momentum.
- Register: between terse CLI utility and calm editorial restraint. It pairs the immediate speed, monospace telemetry, and plain-spoken rigor of developer command-line tools with the generous white space, tight grotesk display type, and visual discipline of modern editorial design.

- **Autonomy**: The platform finds real exploitable flaws and opens repository-aware fixes without waiting for manual triage. Slash-module architecture (aikido /code, /cloud, /attack, /protect) and live product UI frames showing AutoFix PRs and autonomous agent logs.
- **Precision**: Eliminate false positives by understanding full application context and reachability before alerting anyone. Terse claims backed by hard numbers (99% fewer false positives, 7x more vulnerabilities found) and a tight two-font, monochrome-led interface.
- **Velocity**: Security works at engineering speed, from 30-second read-only scans to under-3-minute remediation. Fast 200ms–300ms ease-out interactions, single-line hero proof, and clear pill CTAs that skip sales friction.
- **Candor**: Speak engineer-to-engineer with transparent flat-rate pricing, real benchmarks, and zero fear-based marketing. Short declarative headlines in plain technical language paired with unvarnished product UI screenshots instead of stock imagery.

- The arch emblem evokes a torii gate: a calm, structural threshold that lets legitimate traffic pass while holding the line against threats.
- Like the martial art aikido, the platform redirects incoming risk with zero wasted motion rather than overpowering developers with heavy tooling.
- The slash-prefixed module lockups (/code, /cloud, /attack, /protect) mirror a clean command-line directory tree where every capability has one exact address.
- The dark-bezel product showcase framed on a crisp white canvas acts as a focused terminal window cutting through enterprise clutter.

Verdict: The core identity is sharp and credible: alternating Carbon Black and Pure White sections, a distinctive geometric arch mark, disciplined Aiki Violet accents, and unvarnished UI showcases clearly separate it from melodramatic cybersecurity tropes. However, production execution is drifting across competing light grays, legacy near-black ink and off-brand purple variables, split monospace font declarations, fractional fluid type sizes, and contradictory customer-count claims across pages. Tightening token enforcement and locking social-proof metrics to one source will make the system match the p

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Aiki Violet `#6551f3` | Signals primary conversion actions, the global header emblem, and active interactive focus. | #6551f3 | #6551f3 | Never use as a full-section background fill.; Never tint body paragraphs or secondary dividers with it.; Never substitute brighter or paler off-palette purples. |
| Midnight Indigo `#141031` | Carries hero display headlines, slash-module lockups, and branded links on light canvases. | #141031 |  | Never place on #111111 dark sections.; Never mix with legacy near-black ink variables. |
| Carbon Black `#111111` | Anchors full-bleed dark sections, dark header CTA pills, and primary neutral body ink on light grounds. | #111111 |  | Never stack #111111 text or borders directly on #111111 surfaces without contrast separation.; Never dilute with translucent gray washes on dark backgrounds. |
| Pure White `#ffffff` | Provides the primary light-section canvas, sticky navigation bar, product UI interior, and primary text on dark sections. |  | #ffffff | Never replace with uncalibrated off-whites on primary light sections.; Never use low-opacity white below readable contrast for body copy on #111111. |
| Carbon Mist `#f5f5f6` | Fills light-mode cards, announcement bars, inactive showcase containers, and subtle cool-tinted surfaces. | #f5f5f6 |  | Never use ad-hoc neutral off-whites alongside it.; Never use as text color. |
| Slate Gray `#757575` | Sets secondary descriptions, timestamps, and low-emphasis metadata on light surfaces. | #757575 |  | Never use for primary headlines or CTA labels.; Never set small text in #757575 on #111111 dark backgrounds. |
| Carbon Line `#e5e5e9` | Draws crisp 1px dividers, card outlines, and module tab borders on light surfaces. | #e5e5e9 |  | Never replace with competing gray border hexes.; Never use thicker than 1px for structural framing. |
| Signal Green `#00c07d` | Marks positive security metrics, healthy system indicators, and verified remediation states. | #00c07d | #00c07d | Never use for decorative accents or conversion buttons.; Never set small body copy in #00c07d on #ffffff. |

Ratio on a typical screen: Carbon Black (#111111) 55%, Pure White (#ffffff) 27%, Carbon Mist (#f5f5f6) & Carbon Line (#e5e5e9) 8%, Midnight Indigo (#141031) & Slate Gray (#757575) 6%, Aiki Violet (#6551f3) 3%, Signal Green (#00c07d) 1%.
- Never: Full-bleed #6551f3 section backgrounds or heavy violet washes across text blocks.
- Never: Glassmorphism, backdrop blur filters, or film grain overlays.
- Never: Multi-stop promotional gradients or neon cyber-grid accents.
- Never: Unlisted competing grays, legacy off-brand purples, or near-black ink hexes outside the 8-color palette.
- Never: Alarmist red-and-black cyber-warfare color schemes for marketing pages.
- Never: Small #00c07d text directly on #ffffff backgrounds.

## Type

- Newgrotesk (display and body): A tight, neutral neo-grotesk that delivers architectural authority at 80px display sizes and clean legibility across navigation, CTAs, and engineering prose (fallback: Arial, sans-serif).
- Geist Mono (mono): Provides crisp technical differentiation for autonomous agent badges, CLI snippets, repository paths, and live scan telemetry (fallback: ui-monospace, monospace).

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Display (H1) | 80px | 1.15 | 500 | Hero headlines set in #141031 on #ffffff (or #ffffff on #111111) with -1.5px letter-spacing. |
| Section Heading (H2) | 38px | 1.2 | 500 | Major section titles and narrative transitions across alternating dark and light bands. |
| Module Heading (H3) | 36px | 1.2 | 500 | Feature showcase headings, benchmark callouts, and pillar titles. |
| Body | 15px | 1.5 | 400 | Hero subheadings, body copy, and navigation links; step up to weight 500 for CTA button labels. |
| Small | 13px | 1.5 | 400 | Secondary card copy, inline social-proof lines, announcement bars, and UI metadata. |
| Caption & Telemetry | 10px | 1.4 | 400 | Micro-labels, scan timestamps, and Geist Mono agent status indicators. |

- Tight-tracked display: apply -1.5px letter-spacing exclusively to 80px H1 hero headlines so two-line statements read as a compact architectural block.
- Slash-module lockups: pair the monochrome #141031 arch emblem and bold lowercase 'aikido' with regular-weight slash suffixes ('/code', '/cloud', '/attack', '/protect') inside tab headers.
- Inline pipe-separated proof: sit a single 13px line directly beneath hero CTAs joining customer count and speed proof with a vertical bar ('Trusted by 150k+ orgs | See results in 30sec.').
- Monospace telemetry pills: set autonomous agent states, CLI flags, and scan counts in Geist Mono inside compact 15px-radius pills.
- Never: Never split monospace declarations into alternate family names; declare strictly 'Geist Mono'.
- Never: Never use Geist Mono for marketing headlines, navigation menus, or narrative body paragraphs.
- Never: Never let fluid root CSS leave desktop body or display text on fractional sub-pixel sizes; clamp cleanly at desktop breakpoints.
- Never: Never use all-caps headlines or bulleted feature lists inside cards.

## Form

- Grid: 4px base spacing unit on a 12-column grid capped at 1280px (80rem) with 6vw outer gutters, 40px primary column gaps, and 80px to 112px vertical section padding.
- Radii: Module tabs and compact inputs 8px, Agent status pills and UI badges 15px, Feature and content cards 24px, Dark-bezel product UI showcase frames 30px, Primary and secondary CTA buttons 9999px
- Shadow: Flat cards and containers carry zero drop shadows; shadows appear only as the crisp top inner highlight (inset 0 6px 12px 0 rgba(255, 255, 255, 0.25)) on #6551f3 primary CTA pills and restrained ambient #6551f3 edge illumination framing dar
- Focus: 2px solid #6551f3 outline with 2px offset on light surfaces, inverting to 2px solid #ffffff with 2px offset on #111111 dark surfaces and #6551f3 primary buttons.
- Alternate full-bleed #111111 dark bands and #ffffff light bands to establish rhythm without decorative dividers.
- Enforce clear geometric hierarchy: full pills (9999px radius, 11px 23px padding) strictly for action CTAs, and rounded rectangles (8px–24px) for tabs and cards.
- Keep cards airy with at least 32px internal padding, 1px #e5e5e9 borders on #ffffff grounds, zero bullet points, and strictly one headline plus one subheading.
- Anchor product showcases with a four-column row of equal-width slash-module tabs directly above a dark-bezel SaaS UI frame.

## Motion

- default `ease`: Color, border, and opacity transitions on links, pills, and subtle hover states.
- snappy-out `cubic-bezier(0.165, 0.84, 0.44, 1)`: Module tab switching, navigation dropdowns, and interactive control transitions that decelerate cleanly.
- smooth-out `cubic-bezier(0.215, 0.61, 0.355, 1)`: Product UI frame swaps and larger section entrance transitions.
- fast 200 ms: Compact controls, button hovers, tab highlights, and focus rings.
- standard 300 ms: Default UI state changes, dropdown menus, and active module tab swaps.
- medium 400 ms: Product showcase panel transitions and modal reveals.
- slow 700 ms: Reserved sparingly for large layout reveals or ambient scan progress indicators.
- Prioritize developer responsiveness: interactive elements settle swiftly within 200ms–300ms using clean ease-out deceleration.
- Animate only meaningful product states (switching /code to /attack views, live agent logs, AutoFix PR diffs), never decorative floating graphics.
- Never apply spring bounce, elastic overshoot, parallax scroll-jacking, or looping idle motion to headlines, logos, or CTAs.
- Honor prefers-reduced-motion by disabling spatial displacement and collapsing transitions to instant state changes.

## Voice

A sharp principal security engineer who still ships production code, hates false-positive alert fatigue, and opens a clean pull request instead of filing a vague ticket.

- Website & landing pages: Direct second person ('you', 'your devs', 'your application') speaking peer-to-peer to engineers and technical leaders.
- Product UI & AutoFix PRs: Terse imperative engineering phrasing ('Download Report', 'See results in 30sec', 'Unreachable finding filtered').
- Security research & benchmarks: First-person plural ('we') paired with verifiable methodology, exact counts, and transparent trade-offs.
- Enterprise & government outreach: Candid, factual peer tone focused on deployment models, sovereign execution, and flat-rate clarity—never executive fluff.
- Lead every headline with assertive, concrete outcomes focused on developer velocity and autonomous remediation.
- Back every product or research claim with a specific number, timeframe, or benchmark (e.g., 99% fewer false positives, <3min from finding to fix, 30sec scan results).
- Use exact engineering vocabulary (PRs, SAST, SCA, CVEs, RBAC, reachability, whitebox pentesting) without watering it down or inflating it.
- Bind organization counts ('Trusted by 150k+ orgs') to one canonical variable across all pages so social proof never contradicts itself.
- Write candidly about the failures of fragmented legacy tools without slipping into fear-mongering or cyber-warfare rhetoric.
- Never say: Single pane of glass, Digital transformation, Best-of-breed, Paradigm shift, Synergy, Military-grade security, Holistic enterprise ecosystem, Next-generation cyber defense

- Hero headline & subheading: "Secure everything devs build, ship & run. Continuous, autonomous security that gets developers back to building."
- Core product differentiator: "Security that opens a PR instead of a ticket."
- Category critique: "Software development has changed. Security hasn’t. Fragmented tools, flooding you with false positives while missing real risks; So we fixed it."
- Clean scan empty state: "Zero reachable vulnerabilities detected across 38 repositories. Back to shipping."
- Error message: "Read-only GitHub token expired for org/core-api. Reconnect to resume scanning in 30 seconds."
- Benchmark callout: "Across 1,000+ runs, whitebox AI pentesting uncovered 7x more real vulnerabilities than greybox testing."

## Not us

- Not dark cyber-warfare theater: no glowing matrix grids, hooded hackers, floating shields, padlocks, or fear-driven red-alert graphics.
- Not a legacy enterprise gatekeeper: never hides pricing behind opaque demos, pads copy with buzzwords, or treats engineering velocity as an obstacle.
- Not glossy consumer SaaS: no glassmorphism blurs, film grain textures, bouncy springs, or staged corporate stock photography.
- Not a noisy ticket factory: never clutters layouts with dense bullet walls or unverified alerts when one crisp product screenshot or AutoFix PR proves the point.
