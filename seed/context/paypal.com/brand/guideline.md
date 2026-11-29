# PayPal: brand guideline

Version 1.2. Follow it for anything PayPal shows to the outside world.

## Core

- Claim: "Send in seconds."
- Idea: PayPal unifies everyday transfers, rewarded shopping, savings, crypto, and merchant checkout inside one fast, encrypted digital wallet.
- Register: between everyday retail utility and institutional financial security. It takes punchy, plainspoken directness from everyday retail utility and anchors it with the calm, high-contrast restraint of institutional financial security.

- **Speed**: Move money, complete checkout, and access funds with minimal steps. Imperative headlines under 10 words, single-action card layouts, and 150ms–250ms transitions.
- **Clarity**: State exact rates, repayment cadences, and zero-fee terms up front without fine-print traps. High-contrast #000000 ink on #ffffff canvas paired with concrete figures like '3% cash back' and 'No late fees.'
- **Protection**: Keep financial credentials encrypted and hidden from merchants by default. Plain-language privacy and institutional safeguards placed directly alongside wallet, savings, and crypto claims.
- **Utility**: Serve everyday shoppers and enterprise developers from the same dependable payment rail. Illustration-free system screens, zero decorative clutter, and distinct consumer and developer copy registers.

- An everyday wallet opened flat on a clean white table, holding only the cards and cash you need right now.
- A single tap at a checkout terminal that clears before you slip your phone back into your pocket.
- A sealed vault with a clear ledger on the front: locked inside, completely transparent on the terms.
- A precision railway switchboard routing personal transfers and enterprise API calls along one global track.

Verdict: PayPal's monochrome #000000 wordmark, uncluttered #ffffff canvas, and disciplined consumer-versus-developer copy system give it immediate recognition and credibility. However, the live capture reveals drift on system surfaces: generic fallback typography (system-ui) and abrupt, dead-end block phrasing ('You have been blocked.') undercut the brand's reassuring voice. Because bot protection prevented measuring production marketing pages, these visual tokens govern verified system chrome strictly and require an unblocked capture before extending to full campaign layouts.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Ink Black `#000000` | Renders the monochrome PayPal wordmark, primary headings, primary body copy, and diagnostic reference IDs on light grounds. | #000000 |  | Never use as a full-bleed page background.; Never pair with #666666 text on top of it. |
| Action Blue `#0066ff` | Signals interactivity exclusively on primary CTA button fills, underlined inline links, and keyboard focus outlines. | #0066ff |  | Never use for static headings, body paragraphs, or decorative icons.; Never use as a page or card background fill.; Never render inline text links without a visible underline. |
| Canvas White `#ffffff` | Provides the full-bleed page background, airy whitespace, and high-contrast button label ink on #0066ff fills. | #ffffff | #ffffff | Never tint with gradients or surface grain.; Never pair with #cccccc text. |
| Soft Tint `#f5f5f5` | Fills flat, contained utility, status, and security-challenge cards to separate system messages from the page canvas. | #f5f5f5 |  | Never combine with drop shadows or frosted glass blur.; Never place #cccccc text inside it. |
| Muted Slate `#666666` | Sets secondary status messages, helper prompts, and supporting microcopy below primary headings. | #666666 |  | Never use for primary headlines, CTA labels, or critical diagnostic IDs.; Never set smaller than 13px on #f5f5f5 surfaces. |
| Hairline Gray `#cccccc` | Draws crisp 1px structural borders around #f5f5f5 panels, inputs, and neutral containers. | #cccccc |  | Never use for text or interactive icons.; Never exceed a 1px stroke width. |

Ratio on a typical screen: .
- Never: Any linear, radial, or mesh gradients on backgrounds, cards, or buttons.
- Never: Frosted glass, backdrop blur, surface grain, or heavy drop shadows.
- Never: Off-palette blues, greys, or decorative accent colors outside the six verified tokens.
- Never: Action Blue (#0066ff) applied to non-interactive copy, borders, or large surface fills.
- Never: Low-contrast combinations such as #cccccc text on #ffffff or #666666 headings on #f5f5f5.

## Type

- system-ui (heading): Provides an instant-loading neo-grotesque stack (-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif) with zero font-swap delay on system and security surfaces until unblocked brand webfonts are verified.
- system-ui (body): Shares exact metrics with headings to maintain crisp legibility across UI microcopy, status notices, and developer documentation.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Display | 40px | 1.15 | 700 | Hero consumer propositions and top-level feature statements; set with -0.025em letter-spacing. |
| H1 | 26px | 1.2 | 700 | Page titles, focused card headlines, and security interstitial headers; set with -0.02em letter-spacing. |
| H2 | 20px | 1.3 | 600 | Section headings, product category headers, and developer guide titles; set with -0.01em letter-spacing. |
| H3 | 16px | 1.35 | 600 | Compact subheadings, card titles, and primary CTA button labels; set with 0em letter-spacing. |
| Body | 15px | 1.45 | 400 | Primary UI paragraphs, status panel messages, and single-line card subcopy under 12 words; set with 0em letter-spacing. |
| Small | 13px | 1.4 | 400 | Helper prompts ('Having trouble?'), inline recovery links, and legal disclosure text; set with 0em letter-spacing. |
| Caption | 12px | 1.35 | 600 | Diagnostic reference IDs, numeric footnote markers, and compact metadata labels; set with 0em letter-spacing. |

- Inline links render in #0066ff with a persistent underline so actions remain unmistakable without relying on color alone.
- Quantified consumer rates ('3% cash back', '5% on purchases', '$0 down') carry clean numeric footnote markers linked directly to legal terms.
- Diagnostic IDs render in 12px weight 600 #000000 centered beneath support links for effortless copy-and-paste.
- Display and H1 headlines tighten tracking (-0.025em and -0.02em) to lock bold neo-grotesque phrases into compact visual blocks.
- Never: Never set body or helper copy below 13px, except 12px/600 diagnostic captions.
- Never: Never set Display, H1, H2, or H3 headings lighter than weight 600.
- Never: Never use all-caps styling for consumer headlines, buttons, or error messages.
- Never: Never exceed 10 words in a consumer headline or 12 words in card subcopy.
- Never: Never introduce serif, monospace-display, or rounded novelty fonts.

## Form

- Grid: 8px base unit on a 4/8/12/16/24/32/48/64px scale, centering focused utility and security flows inside a single 340px column.
- Radii: Feature cards 0px, CTA buttons 2px, Inputs and small controls 4px, Utility and security panels 8px, Modals and large containers 12px
- Shadow: Never apply drop shadows; separate every container strictly with #f5f5f5 fills and 1px #cccccc borders on #ffffff canvas.
- Focus: 2px solid #0066ff outline with a 2px offset on all focusable buttons, inline links, and inputs.
- Center the solid #000000 PayPal wordmark on #ffffff with at least 32px clear space above and 40px below before the primary heading.
- Build airy feature cards with exactly 1 headline, 1 subcopy line under 12 words, 1 CTA button, 0 bullet points, and at least 32px internal padding.
- Keep authentication, error, and security-challenge screens strictly illustration-free with one flat #f5f5f5 panel framed by a 1px #cccccc hairline.
- Maintain crisp geometric edges throughout and never use pill-shaped buttons or badges.

## Motion

- standard `cubic-bezier(0.2, 0, 0, 1)`: All interactive state shifts, link hover transitions, and utility container reveals.
- fast 150 ms: Button press feedback, focus ring appearance, and inline link hover shifts.
- base 250 ms: Status message updates, validation reveals, and panel state transitions.
- Animate only opacity, color, and subtle state changes; never use bounce, elastic, or spring physics.
- Keep the PayPal wordmark, security headings, and diagnostic IDs completely static on initial load.
- Honor prefers-reduced-motion by cutting all transitions to 0ms immediately.

## Voice

A direct, dependable specialist who moves your money in seconds and gives you the exact numbers without fine-print detours.

- Consumer website and app: Active second-person ('you', 'your') led by crisp, high-energy imperative verbs.
- Developer portal and docs: Concise second-person capability statements and action-led technical navigation with zero promotional fluff.
- Security and error screens: Calm, factual second-person stating what happened alongside a concrete retry or support action.
- Lead headlines and CTAs with strong action verbs in active voice, under 10 words, with zero hedging words.
- Quantify benefits and fee guarantees explicitly up front ('3% cash back', '5% on purchases', '$0 down', 'No late fees') with numbered footnote markers.
- Pair wallet, savings, financing, and crypto copy directly with plain-language privacy or institutional safeguards ('encrypted', 'FDIC insured').
- Use everyday phrasing ('Paid every two weeks', 'Tap to pay') for consumers and exact integration terms ('REST APIs', 'Webhook events') for developers.
- Never leave an error or security-block state at a dead end; state the issue factually and provide a direct retry or Help Center path.
- Never say: disruptive, revolutionary, Web3, DeFi, bleeding-edge, moonshot, unbanked, guaranteed returns

- P2P transfer headline: "Send in seconds."
- Wallet value proposition: "It’s your do-it-all digital wallet. Load up on offers before you shop. Track your packages. And manage it all on the go."
- Security and privacy assurance: "Your payments are encrypted and we don’t share your full financial info."
- Pay-over-time terms: "Paid every two weeks. No late fees. Won't affect your credit score to apply."
- Developer homepage hero: "Build powerful payment experiences with PayPal APIs, SDKs, and integration guides."
- Security block recovery: "We couldn’t load the security challenge. Refresh the page, check your browser extensions, or contact Help Center with your reference ID."

## Not us

- Not a hype-driven crypto startup trading in buzzwords like 'Web3', 'DeFi', or 'moonshot.'
- Not a decorative fintech interface wrapped in gradients, frosted glass, surface grain, or floating shadows.
- Not a traditional bank burying fees, installment schedules, or credit impact inside dense legal jargon.
- Not a cluttered marketing card stuffed with bullet lists, pill badges, and competing CTAs.
- Not an opaque security wall that blocks users without giving them a clear path back in.
