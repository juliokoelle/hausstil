# SATE: brand guideline

Version 1.4. Follow it for anything SATE shows to the outside world.

## Core

- Claim: "50 % Secco. 50 % Mate. 100 % SATE."
- Idea: A student-built Karlsruhe drink that strips nightlife refreshment down to two honest ingredients—regional Chardonnay-Secco and real Mate tea—framed in raw dark monochrome so the golden bottle does all the talking.
- Register: between late-night club flyer and honest regional bottle label. It takes the dark, high-contrast urgency and ticker rhythm of underground music posters and pairs them with the plain-spoken ingredient clarity of a small regional bottler.

- **Honest**: Real Chardonnay-Secco and brewed Mate tea with natural caffeine, zero artificial flavors, and full transparency about alcohol and origin. Plain ingredient facts in copy and unretouched photography of clear bottles without color filters or hype adjectives.
- **Local**: Created by four Karlsruhe students, regionally bottled, and distributed through neighborhood bars, clubs, and Spätis. City lists on the homepage and marquee, documentary portraits of the founders, and local nightlife culture ties.
- **Direct**: No small talk, no beverage-industry posturing, and no barriers between the makers and the people drinking it. Informal German 'du' copy, short declarative sentences under 25 words per card, and high-contrast pill CTAs.
- **Unpretentious**: Built for long nights and loud music with everyone invited, never gated as a VIP or luxury status symbol. Hand-drawn white stick-figure bottle art paired with a stripped-back four-color monochrome interface.

- Chilled 0.33 L glass bottles packed in translucent ice cubes, where golden liquid cuts through a dark bar counter.
- Two white chalk stick figures clinking bottles on matte black paper, like a quick doodle left on a club flyer.
- A continuous late-night ticker strip announcing cities and ratios like a venue marquee outside a techno club.
- A clean 50/50 split where sparkling regional wine meets caffeinated street tea without hiding either half.

Verdict: The strict dark monochrome interface is the identity's strongest move: keeping all chrome in #0a0a0b, #141416, #ffffff, and #e5e5e5 turns the chilled golden bottle photography into the only color on screen, while the stick-figure duo prevents the layout from feeling cold. The main drift is technical sprawl—pure #000000 button ink sitting beside #0a0a0b, four competing non-pill corner radii, unused type sizes (24px and 36px), and an orphaned red CSS token. Tightening those tokens and keeping the copy calm and declarative will keep the dark-pill UI from sliding into generic tech-template territo

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Night Base `#0a0a0b` | Serves as the primary page canvas, header backdrop, and high-contrast dark ink on Chalk White pills and inverted cards. | #0a0a0b |  | Replace with pure #000000 for dark ink or backgrounds; Tint with colored overlays or subtle blue shifts |
| Club Surface `#141416` | Elevates secondary dark containers, cards, active navigation pills, and horizontal marquee bands above Night Base. |  | #141416 | Use as the full-page default canvas; Place directly on Chalk White grounds |
| Chalk White `#ffffff` | Carries maximum contrast for headlines, the stick-figure logo mark, primary CTA pill fills, and vivid inverted feature cards. |  | #ffffff | Use for long multi-line body paragraphs when Silver Mist is required; Pair with low-contrast gray ink on inverted fills |
| Silver Mist `#e5e5e5` | Provides subdued monochrome hierarchy for body copy, inactive navigation links, marquee text, and hairline container borders on dark grounds. |  | #e5e5e5 | Set on Chalk White backgrounds; Use as a primary CTA button fill |

Ratio on a typical screen: .
- Never: Pure black #000000 in button ink or backgrounds; consolidate all darkest tones on Night Base (#0a0a0b)
- Never: Chromatic UI accents, neon club highlights, or yellow/gold UI buttons that compete with the bottle liquid
- Never: Colored overlays, duotone tints, or dark vignettes applied over product or documentary photography
- Never: Gradients, glassmorphism backdrop blurs, and synthetic noise or grain textures
- Never: Undocumented status colors such as orphaned red tokens outside explicit form validation states

## Type

- Space Grotesk (display): Tight-tracked geometric strokes give headlines and card titles a bold poster weight that matches the uppercase SATE wordmark.
- Inter (body): Neutral, open letterforms keep 18px copy, 14px pill labels, and 12px uppercase marquee strips crisp and effortless to scan on dark grounds.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Display | 96px | 1.02 | 700 | Hero page titles in Space Grotesk with -0.025em tracking and Chalk White ink. |
| Section Heading | 48px | 1 | 700 | Primary section headers in Space Grotesk with -0.025em tracking. |
| Card Heading | 20px | 1.4 | 600 | Feature card titles, city headings, and B2B block titles in Space Grotesk with 0em tracking. |
| Body | 18px | 1.625 | 400 | Introductory copy and short descriptive paragraphs in Inter set in Silver Mist on dark grounds. |
| Control | 14px | 1.43 | 600 | Primary and secondary pill button labels, navigation links, and compact metadata in Inter. |
| Eyebrow | 12px | 1.33 | 500 | Uppercase section kickers, legal 16+ disclaimers, and marquee ticker copy in Inter with 0.025em tracking. |

- Inline phrase highlight: set key brand phrases such as 'Secco Mate für Alle.' in bold Chalk White inside Silver Mist body paragraphs.
- Club marquee strip: uppercase Inter at 12px to 14px with 0.025em letter-spacing, separated by minimal four-point star glyphs.
- Tight poster display: apply -0.025em letter-spacing strictly to 96px Display and 48px Section Heading levels in Space Grotesk.
- City ledger: pair a Chalk White lead label ('In 4 Städten') with evenly spaced Silver Mist city names on one baseline.
- Never: Never set body paragraphs, form fields, or navigation controls in Space Grotesk.
- Never: Never introduce off-scale intermediate sizes such as 24px or 36px; collapse all type onto the six defined levels.
- Never: Never use exclamation marks, decorative italics, or underlined text for non-link emphasis.
- Never: Never exceed 25 words inside a feature card or stack bullet lists inside marketing blocks.

## Form

- Grid: Built on a 4px base unit with a ten-step spacing scale (4, 8, 12, 16, 20, 24, 32, 48, 64, 96px) across a 12-column responsive layout separated by 64px to 96px vertical section breaks.
- Radii: Buttons and navigation pills 9999px, Feature cards and hero photography frames 24px, Standard dark cards and utility containers 16px
- Shadow: Never use drop shadows or glow effects; separate containers solely through Night Base (#0a0a0b) vs. Club Surface (#141416) contrast and 1px Silver Mist hairlines at low opacity.
- Focus: Apply a crisp 2px solid Chalk White (#ffffff) outline with a 2px Night Base (#0a0a0b) offset on dark grounds, inverting to a 2px Night Base outline on Chalk White cards and pills.
- Pair solid Chalk White primary pill buttons (#0a0a0b ink) with transparent hairline-bordered secondary pills (#ffffff ink), using 12px 24px padding in sections and 8px 20px padding in the top bar.
- Keep feature cards airy with at least 32px internal padding, 24px corner radius, zero bullet points, and under 25 words of copy.
- For vivid campaign or CTA feature cards, fill 100% of the 24px container with Chalk White (#ffffff), set copy in Night Base (#0a0a0b), and invert the CTA pill to Night Base fill with Chalk White text.
- Place unedited chilled-bottle photography in 24px rounded frames directly on Night Base or Club Surface, and separate major vertical sections with full-width Club Surface marquee bands.

## Motion

- standard `cubic-bezier(0.4, 0, 0.2, 1)`: Button hovers, pill state swaps, focus rings, and navigation transitions.
- marquee `linear`: Continuous horizontal marquee ticker bands between page sections.
- fast 150 ms: Interactive hover, active press, and navigation pill snaps.
- base 200 ms: Card state shifts, drawer openings, and subtle opacity reveals.
- marquee 28000 ms: One continuous seamless loop of the horizontal brand marquee.
- Interactive pills and links snap cleanly in 150ms without spring bounce, overshoot, or scale distortion.
- Reserve the 28-second linear infinite scroll exclusively for horizontal marquee strips so the page carries one steady club-ticker pulse.
- Bottle photography, display headlines, and the stick-figure logo mark remain completely still—never apply parallax, floating, or tilt effects.
- Honor prefers-reduced-motion by pausing the marquee strip and reducing UI transitions to instant state changes.

## Voice

A student friend working the bar who slides you a cold bottle, skips the sales talk, and tells you straight what is inside.

- Website and Online Shop: Informal German 'du', direct and peer-to-peer.
- B2B Gastronomy and Späti Outreach: Informal German 'du' as fellow people from the local bar and club scene.
- Legal, Alcohol, and Caffeine Notices: Neutral, factual German statement without softening or jokes.
- Address every reader with informal German 'du' and speak from the perspective of four Karlsruhe students rooted in local bar and music culture.
- Write plain, declarative sentences with zero exclamation marks and no hype adjectives.
- Lead with concrete facts—50 % Chardonnay-Secco, 50 % real Mate tea, 5,4 % vol, natural caffeine, regional bottling, and real city names.
- Keep card copy under 25 words with zero bullet points so every block reads in a single breath.
- Include 'Genuss ab 16 Jahren · Bitte verantwortungsvoll genießen.' on every product surface, checkout step, and page footer.
- Never say: Sie (formal corporate German), Disruptive, Ultra-luxury, Exclusive / VIP, Biohacking, Guilt-free, Corporate synergy, Artisanal bespoke, Synthetic energy-boost formula

- Homepage intro: "Wir sind vier Studenten aus Karlsruhe mit einer simplen Mission: Secco Mate für Alle."
- Product feature card: "50 % Chardonnay-Secco vom regionalen Weingut, 50 % echter Mate-Tee. Natürliches Koffein, 5,4 % vol, abgefüllt in 0,33 L Glas."
- Store finder empty state: "In deiner Stadt stehen wir noch nicht im Regal. Schreib uns deine Lieblingsbar oder deinen Späti."
- B2B partner card: "Du betreibst eine Bar, einen Club oder einen Späti. Hol dir SATE direkt aus Karlsruhe in den Kühlschrank."
- Checkout error message: "Die Bestellung konnte nicht gesendet werden. Prüfe deine Adresse und versuche es noch einmal."
- Product footer notice: "Genuss ab 16 Jahren · Bitte verantwortungsvoll genießen. Enthält 5,4 % vol Alkohol und natürliches Koffein aus Mate-Tee."

## Not us

- Not a neon-accented energy drink brand relying on glowing gradients, loud colors, or synthetic caffeine claims.
- Not a formal winery or luxury aperitif addressing customers with corporate 'Sie' and velvet-rope clichés.
- Not a stock-photo lifestyle beverage using tinted duotones, staged models, or disconnected club stereotypes.
- Not a breathless hype machine filled with exclamation marks, superlatives, or functional wellness promises.
- Not a glossy dark-mode glassmorphism template cluttered with drop shadows, grain filters, and dense bulleted specs.
