# SKYLRK: brand guideline

Version 1.2. Follow it for anything SKYLRK shows to the outside world.

## Core

- Claim: "SIGN UP TO BE NEXT ON THE LIST"
- Idea: Weighty, stripped-back streetwear and lifestyle objects released in numbered drops inside a quiet, grain-textured liquid-glass atmosphere.
- Register: between Yeezy and Apple. Takes drop-driven scarcity, oversized neutral silhouettes, and deadpan storefront austerity from Yeezy, and liquid-glass optics, Swiss typographic discipline, and tactile hardware-grade packaging from Apple.

- **Restraint**: Strip away promotional noise so silhouettes, fabrics, and availability speak alone. Floating unboxed garment cutouts with zero prices or badges until interaction, paired with sub-eight-word deadpan UI labels.
- **Tactility**: Ground digital precision in physical weight, analog grain, and optical glass. Uniform fine film noise over sky canvases, 10-layer specular liquid-glass pills, heavyweight oversized fits, and magnetic-enclosure packaging.
- **Scarcity**: Treat every release as a finite, ready-to-ship moment rather than permanent catalog inventory. Numbered release markers like ( ( DROP 12 ) ), blunt SOLD OUT tags, and waitlist capture without countdown timers.
- **Calm**: Deliver celebrity-founded streetwear with zero hype, shouting, or cartoon exuberance. Cool slate-and-mist palette, 350–400ms exponential ease-out motion, and factual copy free of exclamation points.

- Heavyweight hoodies suspended in open sky like low-altitude clouds seen through 35mm film grain.
- Liquid-glass navigation pills catching cold specular light across a frosted viewport.
- A magnetic-enclosure box and soft puffer sleeve that turn everyday apparel and wired earbuds into sealed artifacts.
- Extended, cushioned letterforms in the SKYLRK wordmark echoing the wide drape of an oversized silhouette.

Verdict: The signature system—liquid-glass pills floating over a fine-grained atmospheric sky populated by depth-staggered garment cutouts—is immediately ownable and sharply separates SKYLRK from Drew House. Current execution drifts in code hygiene: hardcoded pure #ffffff leaks onto links, corner radii splinter across 0px, 3px, 4px, and duplicate 8px tokens, generic CSS ease dilutes custom curves, and a 10px monospace baseline strains multi-line reading.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Slate Blue `#677f90` | Carries primary brand identity as dark ink on light surfaces and as the 100% fill for vivid brand cards. | #677f90 |  | Never set Slate Blue text over dark atmospheric skies where contrast falls below 4.5:1.; Never tint or saturate into bright royal or cobalt blue. |
| Cloud White `#fbfbfb` | Serves as the sole light foreground for text, icons, 1px hairline borders, solid pill badges, and translucent liquid-glass fills at 20% (#fbfbfb33) or 80% (#fbfbfbcc). |  | #fbfbfb | Never substitute hardcoded pure #ffffff for #fbfbfb.; Never place Cloud White text or borders directly on Sky Mist or Baby Blue surfaces. |
| Sky Mist `#f7fcff` | Provides the cool, ice-tinted light canvas background for drawers, bright states, and checkout views. | #f7fcff |  | Never use as body text color over photography.; Never warm into cream, beige, or neutral off-white. |
| Baby Blue `#f1f5f7` | Separates secondary panels, subtle wells, and light UI containers from the Sky Mist canvas. | #f1f5f7 |  | Never use as a primary brand accent or CTA button fill.; Never stack Baby Blue directly on dark atmospheric backdrops without glass translucency. |
| Steel Mist `#b3bfc7` | Marks inactive controls, disabled icons, and de-emphasized metadata without introducing harsh gray. | #b3bfc7 | #b3bfc7 | Never apply to active primary body copy or interactive links.; Never use for primary error or confirmation states. |

Ratio on a typical screen: Slate Blue (#677f90) — primary cards, dark ground anchor & light-surface ink 50%, Sky Mist (#f7fcff) — light drawers & bright canvases 20%, Cloud White (#fbfbfb) — foreground type, hairlines, solid pills & liquid glass 13%, Baby Blue (#f1f5f7) — secondary light containers 12%, Steel Mist (#b3bfc7) — inactive controls & muted metadata 5%.
- Never: Hardcoded pure white (#ffffff) on links, borders, or wordmarks.
- Never: High-saturation promotional reds, neons, or sale badges outside garment photography itself.
- Never: Smooth, un-grained CSS gradients standing in for the film-grained atmospheric sky backdrop.
- Never: Inverted CTA pairings or card text with less than a 4.5:1 WCAG contrast ratio.
- Never: Warm browns, yellows, or earthy neutrals anywhere in UI chrome.

## Type

- Suisse Intl (Primary sans-serif for headings, interactive controls, and multi-line body copy.): Provides cool, neo-grotesque neutrality that balances the wide, organic curves of the SKYLRK wordmark without competing with floating garments.
- Suisse Intl Mono (Technical monospace for storefront micro-prompts, inputs, currency toggles, release tags, and tabular numerals.): Gives inventory states, pricing, and drop metadata the crisp, unemotional precision of a shipping manifest or hardware spec sheet.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Display | 24px | 1.05 | 600 | Suisse Intl — campaign headlines, drawer hero titles, and drop release headers. |
| Heading | 16px | 1 | 600 | Suisse Intl — primary section titles, card headlines, and product names (measured h2). |
| Subhead | 14px | 1.2 | 600 | Suisse Intl — secondary headings, primary CTA labels, and navigation controls (measured h3). |
| Body | 13px | 1.45 | 400 | Suisse Intl — single-sentence card subheads, sizing notes, and multi-line checkout or policy text. |
| Mono Control | 12px | 1.3 | 400 | Suisse Intl Mono — input values, tabular cart prices, and currency selectors. |
| Micro Label | 10px | 1.4 | 400 | Suisse Intl Mono — uppercase storefront prompts, placeholders, status tags, and metadata (measured body). |

- Square-bracket framing with single inner spaces for technical selectors: [ €EUR ].
- Spaced double-parenthesis framing for numbered release callouts: ( ( DROP 12 ) ).
- All-caps 10px Suisse Intl Mono for storefront micro-prompts and inventory states: EMAIL, SOLD OUT, OFFICIAL WEB STORE.
- Tabular Slate Blue (#677f90) numerals centered inside solid Cloud White (#fbfbfb) circular counter badges.
- Never: Never set multi-line paragraphs or product descriptions in 10px Suisse Intl Mono; use 13px Suisse Intl Body.
- Never: Never mix conversational sentence-case copy inside monospace utility labels or bracketed tokens.
- Never: Never exceed weight 600 or introduce italic, condensed, or script cuts.
- Never: Never place bulleted lists inside cards; cap card text at one headline, one single-sentence subhead, and one CTA.

## Form

- Grid: 4px base unit (--spacing: 0.25rem) stepped along 4, 8, 12, 16, 24, 32, and 48px, using 16px horizontal button padding, 24px structural margins, and at least 32px internal padding on cards.
- Radii: Text inputs and utility buttons (including skip links) 4px, Secondary panels, light containers, and drawers 8px, Liquid-glass navigation pills and card containers 22px, Primary pill CTA buttons and circular counter badges 9999px
- Shadow: Reserve the 10-layer sRGB inset and outer specular shadow (--shadow-glass) exclusively for translucent Cloud White (#fbfbfb33) liquid-glass pills and floating modals; never add drop shadows beneath floating garment cutouts or flat light pan
- Focus: 1px solid Cloud White (#fbfbfb) outline with 2px offset on dark or Slate Blue grounds, and 1px solid Slate Blue (#677f90) outline with 2px offset on Sky Mist or Baby Blue grounds, always matching the 
- Anchor primary navigation in top-left floating liquid-glass pills (22px radius, #fbfbfb33 fill) balanced by stark 1px outlined utility controls at the top-right.
- Float isolated, transparent-background garment cutouts asymmetrically across a full-bleed fine-grained sky backdrop, modulating opacity and contrast to create foreground-to-mist depth with zero boxed product cards.
- Format brand cards with 100% Slate Blue (#677f90) fill, at least 20px (standardized to 22px) corner radius, at least 32px padding, high-contrast Cloud White text, an inverted 9999px pill CTA, and zero bullet points.
- Eliminate rogue 0px and 3px corners and consolidate duplicate 8px medium/large tokens onto the four-step radius scale (4px, 8px, 22px, 9999px).

## Motion

- ease-out `cubic-bezier(0.23, 1, 0.32, 1)`: Primary exponential deceleration for navigation pills, drawers, and spatial surfaces gliding into place.
- ease-in-out `cubic-bezier(0.77, 0, 0.175, 1)`: Full-viewport transitions, modal swaps, and symmetric panel toggles.
- ease-in `cubic-bezier(0.4, 0, 1, 1)`: Clean exits when dismissing drawers, tooltips, or overlays.
- fast 150 ms: Hover states, focus outlines, and icon color shifts.
- normal 200 ms: Input border feedback, currency toggle switches, and button presses.
- slow 350 ms: Overlay fades, secondary panel transitions, and surface reveals.
- nav 400 ms: Primary navigation glass morphs and drawer entrances.
- Replace all generic CSS ease declarations with named cubic-bezier motion tokens so every transition shares one deceleration signature.
- Glide navigation panels and product drawers smoothly over 350–400ms with ease-out while keeping utility inputs and hovers crisp at 150–200ms.
- Keep the atmospheric film grain static and grounded; never bounce, elastic-overshoot, or wiggle floating garments.

## Voice

An unbothered, heavy-fabric minimalist who arrives dressed for the release, gives exact release facts, and says nothing extra.

- Storefront UI: Impersonal, stark uppercase commands and bracketed utility tokens under eight words.
- Drop announcements & social: Direct, all-caps release markers with date, time, and destination URL.
- Product cards, drawers & checkout: Calm, factual second-person sentence-case with one clear statement per surface.
- Transactional email: Plain, concise confirmation of order, waitlist, or shipping status without small talk.
- Keep all storefront UI labels, prompts, and status indicators uppercase, deadpan, and under eight words.
- Write card subheads, product details, and transactional copy in calm, neutral sentence-case with zero superlatives.
- Never use exclamation marks anywhere across web, email, or packaging.
- Frame utility selectors in square brackets ([ €EUR ]) and numbered drops in spaced double parentheses (( ( DROP 12 ) )).
- State scarcity and inventory plainly (SOLD OUT, READY TO SHIP) without artificial urgency or hype adjectives.
- Never say: discount, clearance, affordable, budget-friendly, flash sale, revolutionary, game-changing, hurry, limited time only, !

- Storefront waitlist prompt: "SIGN UP TO BE NEXT ON THE LIST"
- Unavailable inventory tag: "SOLD OUT"
- Numbered release announcement: "READY TO SHIP ( ( DROP 12 ) ) SKYLRK.com"
- Currency selector: "[ €EUR ]"
- Product card subhead: "Heavyweight brushed cotton hoodie in an oversized silhouette with tonal knit branding."
- Email validation error: "Enter a valid email address."

## Not us

- Not a conventional e-commerce grid of white-boxed product cards, star ratings, and visible price tags.
- Not Drew House's loud, playful cartoon graphic energy or saturated primary-color exuberance.
- Not hyped streetwear drop theater filled with countdown clocks, exclamation marks, and urgency clichés.
- Not sterile, grainless pure-#ffffff tech minimalism lacking analog texture and tactile warmth.
- Not a manifesto-heavy fashion brand explaining its philosophy in multi-paragraph homepage copy.
