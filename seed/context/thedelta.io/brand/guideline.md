# The Delta: brand guideline

Version 1.2. Follow it for anything The Delta shows to the outside world.

## Core

- Claim: "The launchpad for the next wave of generational companies."
- Idea: A permanent Berlin startup campus uniting workspace, venture studio, capital, and founder community as performance infrastructure under one roof.
- Register: between industrial engineering studio and private founder club. It takes architectural utility, directness, and unvarnished pragmatism from the studio, and high-trust hospitality, permanence, and curated access from the club.

- **Continuity**: Founders stay and scale from a day pass to a custom 12+ office without changing address or losing their community. Sequential stage-progression copy and alternating dark-and-light bands that pace long-term growth rather than short-term sprints.
- **Rigor**: Venture building and community selection prioritize customer validation, market truth, and execution over polished decks. Unadorned numerical proof strips (800+, 200+, 75+, 20k+) and concrete pricing in place of vague coworking adjectives.
- **Utility**: Architecture and hospitality exist to speed up decisions and protect founder energy, never for office theatre. High-contrast Midnight Navy scrims over candid industrial photography, generous 32px+ card padding, and a sub-2% accent budget.
- **Candor**: The brand speaks peer-to-peer with honesty about the hard realities of building companies and matching talent. Short, active sentences without hedging, zero bullet bloat in cards, and transparent expectations across studio and workspace copy.

- The interlocking triangle mark stands for delta—both mathematical rate of change and a confluence where founders, talent, and capital meet.
- One roof over every stage frames the Neukölln building as a physical operating system where the next answer sits one floor away.
- Exposed industrial ceilings paired with glass-walled offices signal raw startup execution inside transparent structure.
- A launchpad conveys sustained upward trajectory rather than a three-month accelerator program.

Verdict: The visual foundation is disciplined and distinctive: an alternating Midnight Navy and Cool Alabaster cadence, candid Berlin campus photography, weight-shifted DM Sans display typography, and an accessible dual-magenta system kept under 2% of viewport area. Execution currently drifts in code—an off-token #1a1830 navy, a rose-shifted CTA shadow, fragmented 1px font-size steps from 11px to 20px with undersized semantic h2s, six unstandardized dark-mode white opacities, an unused JetBrains Mono token, and a root --radius: 0rem variable contradicting the live rounded pill-and-card system. Consolid

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Midnight Navy `#1a182f` | Primary dark canvas for hero scrims, stats bands, dark sections, and primary ink on light surfaces. | #1a182f |  | Never substitute the near-duplicate off-token #1a1830.; Never drop hero photo scrim opacity below 45% over detailed photography. |
| Deep Indigo `#211e38` | Elevated dark surface for cards, containers, and tonal layering inside Midnight Navy sections. |  | #211e38 | Never use on Cool Alabaster (#f7f7fa) or Pure White (#ffffff) light sections.; Never use as a text color. |
| Electric Magenta `#e600cf` | High-contrast brand accent reserved strictly for primary CTA pill fills, dark-surface eyebrows, active accents, and focus rings. | #e600cf | #e600cf | Never use for text or eyebrows on light surfaces; use #a5008d instead.; Never exceed 2% of viewport area.; Never fill cards, panels, or full sections with it. |
| Plum Magenta `#a5008d` | Accessible darker magenta for accent text, section eyebrows, and interactive highlights on light backgrounds. | #a5008d |  | Never place on #1a182f or #211e38 dark canvases.; Never use as the primary CTA button fill. |
| Cool Alabaster `#f7f7fa` | Primary light page canvas alternating with Midnight Navy sections to pace long pages. | #f7f7fa |  | Never use as text on dark surfaces; use #ffffff or #ffffffb3.; Never place #f7f7fa cards directly on #f7f7fa canvases without #ffffff elevation. |
| Pure White `#ffffff` | Elevated card surface on light canvases, and primary headline ink, body text, and logo mark on dark surfaces. | #ffffff | #ffffff | Never fragment dark-surface white text beyond 100% (#ffffff), 70% (#ffffffb3), and 50% (#ffffff80).; Never place the white Delta logo mark on light backgrounds. |
| Slate Lavender `#6d6891` | Secondary body copy, metadata, captions, and subdued supporting text on light surfaces. | #6d6891 |  | Never use for primary headlines on light surfaces; use #1a182f.; Never use for text on dark #1a182f or #211e38 canvases. |

Ratio on a typical screen: Midnight Navy (#1a182f) 30%, Cool Alabaster (#f7f7fa) 25%, Pure White (#ffffff) 22%, Deep Indigo (#211e38) 14%, Slate Lavender (#6d6891) 7%, Electric Magenta (#e600cf) & Plum Magenta (#a5008d) 2%.
- Never: Off-token dark navy #1a1830; consolidate all dark fills, ink, borders, and overlays to #1a182f.
- Never: Rose-shifted CTA glow shadows such as rgba(230, 25, 154, 0.45); derive any magenta elevation glow strictly from #e600cf.
- Never: Multi-stop color gradients or decorative background washes; rely on flat palette bands and #1a182f photographic scrims.
- Never: Electric Magenta (#e600cf) rendered as typography on #f7f7fa or #ffffff backgrounds.
- Never: Unstandardized white text alpha values on dark canvases outside 100% (#ffffff), 70% (#ffffffb3), and 50% (#ffffff80).

## Type

- DM Sans (display, heading, body): Clean geometric sans-serif that holds tight negative tracking at 76px hero display scale while staying legible and utilitarian across UI and editorial copy.
- JetBrains Mono (mono): Technical monospace companion reserved strictly for tabular numeric indices (01, 02), floor tags, or structured metadata; remove from stylesheets where unused.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Display | 76px | 1 | 400 | Full-bleed hero statements set at -2.28px tracking, shifting to 700 bold on the final 2 to 3 key words. |
| H1 | 48px | 1.1 | 500 | Primary page titles and secondary hero headlines at -0.02em tracking. |
| H2 | 34px | 1.2 | 500 | Major section headings and large typographic proof points (800+, 200+, 75+) at -0.015em tracking. |
| H3 | 20px | 1.4 | 500 | Card titles, workspace tier names, and subsection headings. |
| Body | 14px | 1.625 | 400 | Default paragraph copy, hero lead copy, and primary navigation labels. |
| Small | 13px | 1.5 | 400 | Secondary descriptions, compact UI annotations, and footer metadata. |
| Caption | 12px | 1.33 | 500 | Uppercase section eyebrows set at 0.08em tracking directly above Display, H1, or H2 headings. |

- Weight-shift hero headline: lead with 76px DM Sans Regular (400) and switch to Bold (700) on the final 2 to 3 outcome words (e.g., "generational companies").
- Tracked magenta eyebrow: place uppercase 12px DM Sans Medium (500) at 0.08em tracking above section headings in #e600cf on dark canvases and #a5008d on light canvases.
- Unadorned metric proof strip: set verifiable campus counts (800+, 200+, 75+, 20k+) in pure white DM Sans directly on solid #1a182f bands without badges, boxes, or icons.
- Never: Never introduce off-scale 1px increments (11px, 15px, 17px, 18px, 19px); snap every text element to the 7-level scale.
- Never: Never style a semantic h2 smaller than an h3; preserve strict visual and structural hierarchy (H2 34px above H3 20px).
- Never: Never set prose paragraphs or marketing headlines in JetBrains Mono.
- Never: Never use decorative italics, outlined display text, or gradients inside letterforms.

## Form

- Grid: 4px base unit following the spacing scale [4, 8, 12, 16, 20, 24, 32, 48, 64, 96]px across full-bleed alternating section bands.
- Radii: Micro elements (badges, inputs, small indicators) 4px, Cards, containers, and interactive stage panels 20px, CTA buttons, navigation items, and floating header bar 9999px
- Shadow: Surfaces remain flat and rely on tonal contrast (#211e38 on #1a182f; #ffffff on #f7f7fa); reserve drop shadows exclusively for a subtle magenta glow (rgba(230, 0, 207, 0.2) to 0.35) beneath filled #e600cf primary CTA pills.
- Focus: 2px solid #e600cf focus ring with 2px offset matching the target border-radius (9999px on pills, 20px on interactive panels), switching to #a5008d where extra contrast is required on light grounds.
- Float the primary navigation as a translucent dark pill (#1a182f at ~72% opacity with a 1px rgba(255, 255, 255, 0.2) border) over hero photography, anchoring the white Delta logo left and a single #e600cf CTA pill right.
- Alternate full-bleed Midnight Navy (#1a182f) and Cool Alabaster (#f7f7fa) sections to create clear structural rhythm on long landing pages.
- Pair filled #e600cf primary CTA pills beside transparent ghost pill secondary buttons bordered in 1px rgba(255, 255, 255, 0.3) on dark hero photography.
- Maintain at least 32px internal padding on content cards, use 0 bullet points inside summary cards, and cap card subcopy at 12 words or fewer.

## Motion

- standard `cubic-bezier(0.4, 0, 0.2, 1)`: Button hovers, link transitions, focus states, and navigation interactions.
- decelerate `cubic-bezier(0, 0, 0.2, 1)`: Section entrances, interactive stage panels, and container reveals.
- fast 150 ms: Hover fills, link color changes, and focus-ring transitions.
- base 200 ms: Navigation dropdowns, pill state toggles, and compact UI feedback.
- moderate 300 ms: Tab panel swaps, drawer opens, and interactive stage switches.
- slow 500 ms: Full-section scroll reveals and large layout transitions.
- Keep all button and navigation feedback crisp at 150ms to 200ms on the standard curve so interactions feel immediate.
- Reserve 300ms to 500ms decelerated motion strictly for panel, stage, and section reveals.
- Never apply spring bounce, looping idle animations, or kinetic text effects to headlines, metrics, or architectural photography.

## Voice

A seasoned Berlin founder-operator who speaks peer-to-peer with calm authority, leads with hard numbers, and has zero patience for startup theatre.

- Website: Direct second-person ("you", "your team") paired with active imperatives ("Book a tour", "Find your space").
- Venture Studio: Candid peer-to-peer second-person focused on validation, execution speed, and shared accountability.
- Campus & Community: Grounded first-person plural ("we", "at The Delta") anchored in member progress and live events.
- Lead with verifiable campus proof, numbers, and pricing (e.g., 800+ members, 200+ companies, From €25 a day, Teams of 2–12).
- Write crisp, rhythmic sentences with parallel structure that trace real progression and outcomes.
- Contrast performance infrastructure and customer validation against superficial perks or hype.
- Use active verbs and direct statements; remove hedging words and AI-polished filler.
- Keep card subcopy at 12 words or fewer and never rely on bulleted perk lists.
- Never say: gimmicks, luxury, vanity perks, cold intros, transactional, synergy, world-class, corporate

- Hero value proposition: "Work alongside 800+ members from 200+ companies, and find the next answer one floor away."
- Workspace scaling pitch: "Start with a day pass, take a dedicated desk, then move into your own office as the team grows. Same building, same community, no change of address."
- Design philosophy statement: "Great office design isn't decoration, it's infrastructure that shows up in outcomes."
- Venture studio application prompt: "Skip the polished deck. Show us the customer problem, what you have tested, and why your team will win."
- Form error message: "Enter a valid work email so we can confirm your campus tour."

## Not us

- Coworking office theatre—no staged stock smiles, decorative illustrations, novelty perks, or motivational wall slogans.
- A short-term accelerator—never positioned as a three-month cohort with an exit date, but as a permanent building you grow inside.
- A traditional commercial landlord—never bureaucratic, stiff, or focused on square-meter lease jargon over founder outcomes.
- A hype-driven pitch machine—never relies on vague superlatives, oversold startup myths, or AI-polished filler without proof.
- A neon or gradient tech brand—never floods surfaces with Electric Magenta or decorative washes; discipline stays dark navy, alabaster, and <2% accent.
