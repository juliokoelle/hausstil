# Reonic: brand guideline

Version 1.2. Follow it for anything Reonic shows to the outside world.

## Core

- Claim: "Das KI-Betriebssystem für Installateure erneuerbarer Energien."
- Idea: Unify 3D planning, quoting, CRM, and field execution in one AI operating system so renewable installers spend their hours on roofs instead of in paperwork.
- Register: between skilled trade workshop and modern software cockpit. It takes grounded practical authority and plain-spoken urgency from the skilled trade workshop, and pairs it with instant, uncluttered control from the modern software cockpit.

- **Pragmatism**: Software exists to move real jobs from roof scan to grid registration, not to showcase technology for its own sake. Product mockups built from real 3D solar layouts, kW ratings, and street addresses instead of decorative illustrations.
- **Velocity**: Compress quoting, follow-ups, and administrative overhead from days to minutes so independent installers outpace larger rivals. 150ms UI transitions, imperative German copy, and WhatsApp lead intake that scores a prospect in seconds.
- **Autonomy**: Installation teams stay in command of customer relationships while AI agents and backend services clear repetitive work. Airy layouts with one clear pill CTA and transparent AI chat threads listing completed actions.
- **Precision**: Accurate drone photogrammetry and energy simulation remove guesswork before a crew steps onto a roof. Strict 4px layout rhythm, tight GeistSans display tracking, and thermal data renders framed on a quiet warm-paper ground.

- The twin-wing chevron inside the dark rounded square reads as parallel workflows—planning, sales, and installation—converging into forward momentum.
- Thermal 3D roof renders turn sunlight and roof geometry into a working blueprint rather than marketing gloss.
- Subtle grain on Warm Paper beneath crisp device frames bridges the tactile feel of an architectural site plan with live software.
- The solid Carbon Ink pill CTA acts like a contractor's tool handle: dark, grounded, and built for immediate grip.

Verdict: Reonic's core visual restraint—Warm Paper (#fdfdfb), Carbon Ink (#1b1d20), a single Solar Amber (#ee8038) headline flash, and authentic 3D roof plus WhatsApp product views—gives it sharper trade credibility than typical climate-tech SaaS. Execution drifts in the details: near-duplicate off-whites (#fbfaf7, #f7f5ef), Warm Espresso (#2d1800) nav links clashing subtly with charcoal text, leaked WhatsApp chat greens, rogue 14px radii, and an H1 whose computed weight (400) and 0.8 line-height contradict its visual bold styling need immediate tightening.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Carbon Ink `#1b1d20` | Anchors primary typography, the logo mark, dark contrast sections, and primary pill CTA buttons. | #1b1d20 |  | Never substitute pure black #000000 for text or dark sections.; Never use as foreground text on dark charcoal surfaces. |
| Warm Espresso `#2d1800` | Sets top-level navigation menu triggers as a subtle warm-dark counterpoint on the light header. | #2d1800 |  | Never use for body paragraphs, headings, or primary CTAs.; Never place on dark #1b1d20 backgrounds. |
| Solar Amber `#ee8038` | Highlights a single key phrase in hero display headlines and echoes solar/thermal irradiance inside product visuals. | #ee8038 | #ee8038 | Never use for body text, long passages, or standard UI links.; Never flood full page sections or replace Carbon Ink on primary pill CTAs.; Never highlight more than one short phrase per headline. |
| Warm Paper `#fdfdfb` | Serves as the primary page canvas with subtle paper grain on light views and soft secondary copy on dark sections. |  | #fdfdfb | Never drift into near-duplicate off-whites like #fbfaf7 or #f7f5ef.; Never use for elevated cards that must separate from the page ground. |
| Pure White `#ffffff` | Elevates UI cards and device screens above Warm Paper and carries primary high-contrast text on dark #1b1d20 surfaces. | #ffffff | #ffffff | Never replace Warm Paper (#fdfdfb) as the outer hero page canvas.; Never float white cards on light grounds without a #e5e7eb66 hairline or soft ambient shadow. |
| Mist Hairline `#e5e7eb` | Draws subtle structural borders and dividers at 40% opacity (#e5e7eb66) across light surfaces. | #e5e7eb |  | Never render at 100% opacity as heavy dark card outlines.; Never use as a surface fill or readable text color. |

Ratio on a typical screen: Warm Paper (#fdfdfb) 52%, Pure White (#ffffff) 22%, Carbon Ink (#1b1d20) 18%, Solar Amber (#ee8038) 4%, Mist Hairline (#e5e7eb) 3%, Warm Espresso (#2d1800) 1%.
- Never: Near-duplicate warm off-whites (#fbfaf7, #f7f5ef) that fragment the Warm Paper (#fdfdfb) canvas.
- Never: Leaking embedded chat mockup greens (#d9fdd3, #dcf8c6) or chat beige (#e5ddd5) into global brand styles outside isolated demo frames.
- Never: Eco-cliché leaf greens, neon AI purples, or iridescent gradients.
- Never: Frosted-glass blur overlays on top of grainy or high-contrast backgrounds.
- Never: Solar Amber (#ee8038) set at body size (16px or smaller) on light grounds.

## Type

- GeistSans (Primary headings, body copy, navigation, and product UI): Crisp geometric sans-serif with tight display tracking and clean numerals suited to kW specs, pricing tables, and field software.
- Reonic Noto Serif (Secondary editorial display accent): Provides restrained editorial contrast for occasional spotlight quotes or callouts without entering core UI controls.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Hero H1 | 50px | 1.08 | 700 | Primary page hero headline in GeistSans at -1px tracking; supersedes the broken computed 400 weight and 0.8 line-height. |
| Section H2 | 36px | 1.1 | 600 | Major section titles in GeistSans with -0.72px letter-spacing. |
| Card H3 | 24px | 1.33 | 700 | Feature card titles, workflow panel headings, and dialog headers. |
| Body | 16px | 1.5 | 400 | Standard paragraphs, hero subheadlines (maximum 2 lines), and feature explanations. |
| UI / Small | 14px | 1.43 | 500 | Top navigation links, pill CTA labels, and compact controls; drop to weight 400 for secondary helper copy. |
| Caption | 12px | 1.33 | 400 | Timestamps, metadata tags, and legal notes; hard floor of the type scale. |

- Two-tone Hero H1: render the full headline in Carbon Ink (#1b1d20) and highlight exactly one core phrase in Solar Amber (#ee8038).
- Negative display tracking: apply -1px letter-spacing on 50px H1 and -0.72px on 36px H2; keep tracking normal at 24px and smaller.
- Editorial serif accent: restrict Reonic Noto Serif to standalone editorial callouts, never inline within functional UI or navigation.
- Never: Never introduce off-scale sizes such as 11px, 13px, or 15px; snap all copy to 12, 14, 16, 24, 36, or 50px.
- Never: Never ship H1 with line-height below 1.05 or unbolded 400 weight.
- Never: Never exceed two lines in hero subheadlines or stack bullet lists inside hero blocks.
- Never: Never set navigation, buttons, form inputs, or body paragraphs in Reonic Noto Serif.

## Form

- Grid: 4px base spacing grid (--spacing: 0.25rem) stepped across 4, 8, 12, 16, 20, 24, 32, 48, 64, and 96px, with at least 24px between vertical content blocks and 32px minimum padding inside cards.
- Radii: Inputs, tags, and small inline badges 6px, Navigation items, dropdowns, and compact controls 10px, Standard UI cards and feature panels 16px, Large showcase containers and hardware device frames 24px, Primary and secondary pill CTA buttons 9999px
- Shadow: Apply soft, wide ambient drop shadows (0px 20px 60px rgba(0, 0, 0, 0.15)) to overlapping hardware mockups and elevated showcase surfaces over #fdfdfb; flat structural cards use 1px #e5e7eb66 borders instead.
- Focus: 2px solid #ee8038 outline with 2px offset on #fdfdfb and #ffffff surfaces, and 2px solid #ffffff outline with 2px offset on dark #1b1d20 surfaces, triggered only on :focus-visible.
- Layer a subtle paper-grain texture over the #fdfdfb hero canvas and place solid #ffffff cards and device frames on top—never frosted glass.
- Keep hero and conversion modules airy: headline, 2-line subheadline, and one primary #1b1d20 pill CTA with zero bullets.
- Pair a background dark-bezel tablet showing 3D PV roof planning with a foreground smartphone showing a real Reonic KI WhatsApp thread.
- Snap rogue 14px, 56px, and 58px radii back onto the tokenized 6, 10, 16, 24, and 9999px scale.

## Motion

- standard `cubic-bezier(0.4, 0, 0.2, 1)`: Baseline curve for over 90% of interactive states including hovers, nav dropdowns, buttons, and tabs.
- enter `cubic-bezier(0, 0, 0.2, 1)`: Decelerating entrances for modals, workflow panels, and incoming AI chat messages.
- fast 150 ms: Default micro-interactions on buttons, links, checkboxes, and nav triggers.
- normal 200 ms: Dropdown menus, popovers, and tab content swaps.
- slow 300 ms: Larger drawer reveals, modal openings, and workflow state transitions.
- emphasis 500 ms: Initial staging of hero hardware mockups or 3D roof view transitions.
- Interactive controls respond within 150ms using subtle opacity, surface contrast, or directional arrow shift (↗) with zero bounce.
- AI chat bubbles and workflow panels enter cleanly along the enter curve (200–300ms) without elastic overshoot.
- Headlines, navigation bars, and body copy never float, parallax-drift, or run continuous idle animations.
- Under prefers-reduced-motion, replace all motion above 150ms with immediate state changes.

## Voice

A sharp operations lead who has run installation crews—direct, pragmatic, fluent in kW and deadlines, and impatient with software jargon.

- Website & Product UI: Direct informal second person ('Du') using active German imperatives ('Plane', 'erstelle', 'schließe ab', 'verwalte').
- WhatsApp AI Agent: Operational shorthand built from real job data: lead name, system size, roof type, status checkmark, and priority score.
- Utility & Enterprise Partnerships: Same concrete, zero-fluff trade vocabulary, shifting to formal 'Sie' only in utility procurement or white-label proposals.
- Start with a concrete imperative verb tied to winning or finishing installations rather than abstract software positioning.
- Prove every AI claim with a specific task, real figure, or completed action (kW capacity, roof type, appointment date, lead score).
- Write short single-clause statements; strip hedging ('könnte', 'hilft dabei') and bureaucratic filler.
- Anchor every feature in real installer bottlenecks: 3D roof planning, offers, grid registration, financing, and on-site execution.
- Keep solar PV, heat pump, battery, and EV terminology clear enough for both a sales rep at a customer's table and a technician on site.
- Never say: disruptive, revolutionary, game-changer, magic, synergy, enterprise-only, hyper-scale, Web3

- Hero headline: "Das KI-Betriebssystem für Installateure erneuerbarer Energien."
- Hero subheadline: "Plane PV-Anlagen und Wärmepumpen, erstelle Angebote, schließe Aufträge ab und verwalte alle Projekte – alles auf einer KI-basierten Plattform."
- WhatsApp AI confirmation: "Lead angelegt ✓ Anna Weber, 12 kW Solar auf Ziegeldach. Bewertung 87/100 – Vor-Ort-Termin für Montag, 10:00 Uhr vorgeschlagen."
- Services value proposition: "Wir übernehmen Netzanschluss, Finanzierung und Drohnen-Aufmaß, damit dein Team verkauft und montiert."
- Empty projects state: "Noch keine Projekte angelegt. Adresse eingeben, Dach in 3D planen und das erste Angebot in 5 Minuten erstellen."
- Upload error message: "Drohnenbilder konnten nicht verarbeitet werden. Lade mindestens 20 überlappende Aufnahmen hoch und starte den 3D-Scan erneut."

## Not us

- Not a greenwashing climate-tech manifesto: no leaf icons, glowing Earth graphics, or vague planet-saving slogans.
- Not a neon sci-fi AI brand: no dark purple-cyan glows, robotic brains, or unexplained 'AI magic' claims.
- Not a legacy enterprise ERP: no dense grey tables on marketing pages, tiny 11px labels, or multi-clause corporate jargon.
- Not a casual consumer lifestyle app: no bouncy spring physics, cute slang, or staged stock photos of smiling families.
- Not a glassmorphism showcase: no blurred translucent panels competing against grainy canvases.
