# Arbio: brand guideline

Version 1.2. Follow it for anything Arbio shows to the outside world.

## Core

- Claim: "Deine Apartments. Unser Job. Dein Ertrag."
- Idea: Arbio pairs AI-driven revenue and operations software with local European hospitality teams so property owners earn more with live visibility and travelers stay in homes that run effortlessly.
- Register: between Architectural gallery minimalism and Warm European hospitality. It takes visual discipline, generous dark negative space, and crisp geometric precision from architectural minimalism, and pairs them with sunlit interiors, relaxed human portraits, and direct, welcoming phrasing from European hospitality.

- **Clarity**: Owners see live pricing decisions, forecasts, and performance in real time instead of waiting for opaque monthly statements. High-contrast #ffffff typography on #161616 canvases, light-mode Profit Pilot Dashboard previews, and claims backed by concrete percentages and unit counts.
- **Precision**: Software automates thousands of daily price adjustments, channel updates, and instant multilingual replies without operational noise. Single-weight 400 typography, uppercase Monument Grotesk Mono controls, a strict 4px spacing grid, and crisp 150ms transitions.
- **Hospitality**: Automation handles routine operations so local teams can deliver warm, reliable stays that feel like a home rather than a hotel room. Sunlit European architectural and interior photography paired with candid human portraits framed cleanly against the dark interface shell.
- **Composure**: The company replaces the stress of manual rental management with calm, full-service reliability from one point of contact. Generous negative space, zero drop shadows, short period-separated headlines, and calm copy free of exclamation marks or urgency.

- The capital A in the Arbio wordmark bends vertically below its crossbar to form a pitched roof over straight walls, uniting architecture and shelter in one geometric stroke.
- The #161616 interface acts as a quiet architectural gallery wall that makes sunlit European interiors and bright white software dashboards step forward.
- The Profit Pilot Dashboard operates like a financial cockpit that replaces the blind flight of end-of-month spreadsheets with live instruments.
- An always-open apartment door that welcomes guests in any language at any hour without waking the owner.

Verdict: The core visual frame is strong and unmistakable: a shadow-free #161616 shell, a distinctive house-framed geometric wordmark, and sharp contrast between dark editorial chrome and sunlit hospitality photography. Execution drifts in four fixable spots: near-duplicate dark grays dilute #2f2f2f, semantic H1 styling sits below H2 and body sizes, marketing copy switches between informal 'du' and formal 'Sie', and #ddf299 lacks a strict placement boundary. Locking those tokens and voice rules turns a strong site into a cohesive operating system.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Obsidian Canvas `#161616` | Primary full-bleed page background that frames photography, wordmark, and product mockups. |  | #161616 | Never replace with pure black or gradient fills.; Never use as a card fill stacked directly on top of another #161616 surface without a #212121 container. |
| Charcoal Surface `#212121` | Elevated dark container background for section blocks, dark cards, and grouped panels. |  | #212121 | Never add drop shadows to separate #212121 from #161616.; Never set muted #939393 body paragraphs longer than two lines on #212121. |
| Graphite Control `#2f2f2f` | Fill for secondary buttons, top announcement strips, and compact interactive controls on dark surfaces. |  | #2f2f2f | Never substitute near-duplicate dark grays for thumbnails, inverse badges, or hover states.; Never pair with #121212 text. |
| Pure White `#ffffff` | Primary foreground ink on dark grounds, hero wordmark fill, primary CTA button fill, and light-mode portal card canvas. | #121212 | #ffffff | Never apply opacity transparency to simulate muted gray instead of using #939393.; Never use #ffffff text on #ddf299. |
| Lime Highlight `#ddf299` | Sparse focal accent for active status markers, keyboard focus outlines, and single high-priority brand highlights. |  | #ddf299 | Never place #ddf299 text, icons, or borders on #ffffff light surfaces.; Never fill full-width sections or primary marketing backgrounds with #ddf299. |
| Muted Ash `#939393` | Secondary metadata, captions, timestamps, and subdued labels on #161616 and #212121 surfaces. |  | #939393 | Never use for primary headlines, button labels, or navigation items.; Never set #939393 text on #ffffff backgrounds where contrast drops below accessibility standards. |
| Deep Ink `#121212` | High-contrast dark text inside #ffffff primary CTA buttons and light-mode Arbio Portal UI screens. | #121212 | #ffffff | Never use as a full-page dark background instead of #161616.; Never place on #212121 or #2f2f2f surfaces. |

Ratio on a typical screen: .
- Never: Drop shadows, ambient glows, glassmorphism blurs, or film grain overlays on UI surfaces.
- Never: CSS color gradients on backgrounds, buttons, or typography.
- Never: Near-duplicate unapproved dark grays outside the canonical #161616, #212121, and #2f2f2f steps.
- Never: Lime Highlight (#ddf299) placed on Pure White (#ffffff) surfaces.
- Never: Decorative neon, purple, or electric-blue AI clichés outside the seven-color palette.

## Type

- Haas Grot Disp (display): Provides crisp Swiss architectural poise for large headlines, section titles, and primary marketing copy at a single steady weight.
- Inter Variable (body): Keeps compact interface chrome, top announcement banners, and dense portal data legible at small pixel sizes.
- Monument Grotesk Mono (mono): Gives interactive CTA buttons and technical labels an engineered, instrument-panel precision.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Display | 64px | 1 | 400 | Flagship campaign statements and primary hero headlines in Haas Grot Disp. |
| H1 | 48px | 1.05 | 400 | Standard page H1 titles and secondary hero headlines in Haas Grot Disp. |
| H2 | 40px | 1 | 400 | Major section headers and rhythmic two-part value propositions in Haas Grot Disp. |
| H3 | 24px | 1.2 | 400 | Card titles, positioning sublines beside the wordmark, and feature headers in Haas Grot Disp. |
| Body | 18px | 1.4 | 400 | Primary editorial paragraphs and value explanations in Haas Grot Disp; use 16px Inter Variable at 1.5 line-height only inside dense portal UI. |
| Small / Button | 14px | 1.43 | 400 | Uppercase Monument Grotesk Mono for CTA buttons, and sentence-case Inter Variable for navigation links and announcement strips. |
| Caption | 12px | 1.33 | 400 | Legal notes, chart labels, and subdued #939393 metadata in Inter Variable. |

- Primary and secondary CTA labels are always set in 14px uppercase Monument Grotesk Mono at weight 400 with 16px horizontal padding.
- The landing hero pairs the oversized #ffffff Arbio wordmark baseline-aligned beside a two-line Haas Grot Disp positioning statement.
- Expandable top-level navigation items append a plain '+' character in #939393 or #ffffff rather than chevron icons.
- Key marketing headlines break into two or three short fragments separated by periods rather than bolding or color-splitting individual words.
- Never: Never assign the semantic H1 tag to 16px utility or banner text; reserve H1 strictly for 48px to 64px Haas Grot Disp page titles.
- Never: Never use bold weights (600-900), italics, or underlines to force emphasis in marketing headlines.
- Never: Never set multi-sentence body paragraphs in Monument Grotesk Mono.
- Never: Never place bullet lists or more than 25 words of copy inside showcase cards.

## Form

- Grid: All spacing, padding, and gaps derive from a 4px base unit (0.25rem) using the fixed scale 4, 8, 12, 16, 20, 24, 32, 48, 64, and 96px.
- Radii: Small controls, inputs, and icon chips 6px, Primary and secondary CTA buttons 8px, Feature cards, dashboard frames, and photography containers 20px, Compact status badges and filter pills 9999px
- Shadow: Never apply drop shadows; separate elevation solely through flat surface steps (#161616 to #212121 to #2f2f2f) and clean 20px-rounded image framing.
- Focus: Apply a 2px solid #ddf299 outline with 2px offset on dark surfaces (#161616, #212121, #2f2f2f) and a 2px solid #121212 outline with 2px offset on #ffffff buttons and light portal cards.
- Open landing pages with generous #161616 negative space above the oversized #ffffff Arbio wordmark and its two-line positioning statement, leading directly into a horizontal strip of 20px-rounded visual cards.
- Alternate warm sunlit European architecture and interior photographs with clean light-mode Arbio Portal mockups floating over soft pastel blurred photographic backdrops.
- Apply at least 32px internal padding to content cards and unify all large card corners strictly on 20px without mixing in other large radii.
- Keep the top announcement strip full-bleed at 0px radius as a dedicated banner component rather than styling it with button tokens.

## Motion

- standard `cubic-bezier(0.4, 0, 0.2, 1)`: Interactive state changes including button fills, navigation dropdown toggles, and control hovers.
- decelerate `cubic-bezier(0, 0, 0.2, 1)`: Entering modals, accordion panels, and horizontal card strip reveals.
- fast 150 ms: Hover fills, focus rings, dropdown arrows, and micro-control feedback.
- medium 300 ms: Panel expansions, drawer transitions, and section content reveals.
- Buttons transition color and surface contrast smoothly in 150ms without vertical bounce, scale jumps, or shadow expansion.
- Dashboard mockups and photography cards settle cleanly with 300ms ease-out reveals rather than parallax drift or elastic spring physics.
- The hero Arbio wordmark, top announcement strip, and navigation bar never animate continuously or auto-scroll.

## Voice

A sharp, unhurried European hospitality operator who knows the revenue math cold and still makes sure the apartment is warm when the guest arrives.

- Website and landing pages (DE): Informal 'du' / 'dein' consistently across owners, property managers, and guests.
- Navigation promos and editorial magazine (DE): Informal 'du' / 'dein' (replace all legacy formal 'Sie' / 'Ihre' copy).
- Arbio Portal and Profit Pilot Dashboard: Direct second-person ('du' in German, 'you' in English) focused on clear actions and live metrics.
- Guest communications: Warm, direct 'du' in German or natural 'you' in English, adapting seamlessly to the guest's language.
- Build major headlines from two or three short, parallel fragments separated by periods.
- Substantiate AI and revenue claims with concrete operational numbers such as percentage yield gains, response times in seconds, or unit counts.
- Write with calm, plain phrasing: use zero exclamation marks, zero superlatives, and zero artificial urgency.
- Pair AI capability with human hospitality teams so technology always reads as relief and transparency rather than cold automation.
- Use natural modern German mixed with accepted hospitality and PropTech terms like Revenue Management, Dashboard, Self-Check-in, and PMS.
- Never say: disruptive, revolutionary, game-changing, synergy, bleeding-edge, world-class, guaranteed returns, budget, Sie / Ihre (in German customer-facing copy)

- Hero positioning: "KI-Property-Management für Ferienimmobilien."
- Revenue claim: "KI und Team übernehmen. Dein Umsatz steigt. Im Schnitt 10 % mehr Ertrag pro Apartment."
- Guest stay value proposition: "Ein Hotelzimmer ist kein Zuhause. Ein Apartment schon."
- Navigation promo banner: "Full-Service für deine Ferienimmobilie. Ein Ansprechpartner. Volle Kontrolle."
- Empty dashboard state: "Noch keine Buchungsdaten vorhanden. Verbinde dein PMS, um Live-Prognosen und Preisempfehlungen im Profit Pilot Dashboard zu sehen."
- Error message: "Die Preisaktualisierung konnte nicht gespeichert werden. Prüfe deine Verbindung und versuche es erneut."

## Not us

- Not a glowing purple-and-neon AI startup full of abstract 3D blobs, sparkles, and futuristic hype.
- Not a budget travel booking aggregator cluttered with discount badges, red urgency timers, and exclamation marks.
- Not a stiff traditional German Hausverwaltung hiding behind formal 'Sie' letters and end-of-month PDF statements.
- Not a cold software-only tool that treats hospitality as a spreadsheet while forgetting the guest's actual stay.
- Not a glossy SaaS landing page built on drop shadows, glassmorphic cards, and multi-color gradients.
