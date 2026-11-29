# Vonage: brand guideline

Version 1.2. Follow it for anything Vonage shows to the outside world.

## Core

- Claim: "Big value. No surprises."
- Idea: Vonage unifies programmable communications APIs, unified communications, contact centers, and mobile network intelligence into one transparent enterprise platform.
- Register: between carrier-grade engineering and plainspoken developer utility. It draws structural precision and verifiable reliability from telecommunications engineering while keeping copy, pricing, and interfaces direct and immediately usable for software builders.

- **Clarity**: Complex omnichannel and network capabilities are reduced to direct choices and readable documentation. High-contrast #313131 typography on #ffffff surfaces, one headline per card, and subheadlines under 16 words.
- **Transparency**: Buyers and builders see exact usage-based pricing, supported channels, and carrier terms upfront. Plain declarative pricing tables with explicit currency units, volume tiers, and zero hidden fee language.
- **Reliability**: Enterprise voice, messaging, video, and fraud prevention run on carrier-grade infrastructure backed by mobile network intelligence. Crisp 0px geometric framing, utilitarian interfaces, and verifiable proof points such as Gartner CPaaS rankings.
- **Directness**: Developers and IT leaders reach working code and business outcomes without marketing friction. Second-person copy paired directly with authentic API Developer Center code frames and flat functional pictograms.

- The split black V monogram suggests two independent paths converging cleanly into a single verified connection.
- The monochrome grid and 1px hairline borders evoke a precision circuit schematic where every route is visible and intentional.
- Flat channel illustrations pairing phones with speech bubbles depict programmable APIs bridging business logic directly to human conversation.
- Vea, the brand mascot, embodies a composed conduit linking two sides of an exchange with zero noise.

Verdict: Vonage has a disciplined four-tier visual asset system, a sharp monochrome V monogram, and a clear developer-oriented voice grounded in transparent usage pricing. However, the live homepage capture is intercepted by an unbranded security interstitial that leaks browser-default #0000ee link blue and blocks measurement of production brand tokens. Across crawled pages, semantic H1 misuse in pricing tables, unhydrated template variables, empty blog author avatars, and conflicting developer counts undermine enterprise credibility.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Vonage Black `#000000` | Renders the primary Vonage V monogram logo mark and fills the sole primary CTA button. | #000000 | #ffffff | Never use #000000 as a default page background on light editorial or pricing pages.; Never apply #000000 fill to secondary buttons, badges, or decorative card blocks.; Never pair #000000 text or marks with low-contrast dark surfaces without inverting to #ffffff. |
| Pure White `#ffffff` | Provides the primary page canvas, card surface, and inverted text color inside #000000 CTA buttons. |  | #ffffff | Never layer translucent overlays, glass effects, or surface grain over #ffffff.; Never rely on drop shadows instead of #d9d9d9 borders to separate #ffffff containers. |
| Charcoal Ink `#313131` | Sets all primary headings, body copy, table data, code text, and inline text links on light surfaces. | #313131 | #ffffff | Never replace #313131 inline link text with browser-default #0000ee.; Never set #313131 text on #000000 backgrounds. |
| Hairline Gray `#d9d9d9` | Draws 1px horizontal rules, table gridlines, input outlines, and card container borders. | #d9d9d9 | #313131 | Never use #d9d9d9 for body copy, captions, or essential UI labels.; Never thicken #d9d9d9 dividers beyond 1px for structural framing. |

Ratio on a typical screen: .
- Never: Unstyled browser-default link blue (#0000ee) on marketing, pricing, or security interstitial pages.
- Never: Any color gradient, color wash, glassmorphism, or textured surface grain.
- Never: Off-palette accent fills on cards, banners, or secondary buttons.
- Never: Colored drop shadows or soft-tinted elevation behind #ffffff containers.

## Type

- system-ui (heading): Measured heading font stack delivering crisp geometric legibility and fast rendering across enterprise devices until production webfonts are verified past the WAF.
- system-ui (body): Measured body stack ensuring uniform readability across long-form pricing tables, documentation, and security notices.
- monospace (mono): Distinguishes copyable API snippets, endpoints, verification codes, and system reference IDs from prose.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| H1 / Page Title | 40px | 1.25 | 600 | Single primary page title per document. |
| H2 / Section Heading | 24px | 1.25 | 600 | Major page sections, pricing block titles, and card headlines. |
| H3 / Table & Subsection Header | 18px | 1.33 | 600 | Semantic pricing table column headers (<th>) and secondary component headings. |
| Body | 16px | 1.5 | 400 | Standard paragraphs, card subheadlines under 16 words, and feature descriptions. |
| Code / Monospace | 14px | 1.5 | 400 | Inline technical identifiers, Ray IDs, and copyable API Developer Center snippets in monospace. |
| Small / Legal | 12px | 1.5 | 400 | Registered trademark footers (VONAGE® and the V logo®), billing footnotes, and metadata. |

- Parallel two-clause headlines separated by a period (for example, 'Big value. No surprises.') set in 600-weight system-ui with normal letter-spacing.
- Inline technical IDs, API parameters, and currency-per-request tokens set in 14px monospace to separate machine data from prose.
- Text links styled in #313131 with a crisp 1px underline rather than browser-default blue.
- Never: Render strictly one H1 (40px) per page; never use H1 elements for pricing table headers or newsletter confirmations.
- Never: Never use exclamation marks, all-caps emphasis, or promotional superlatives in headlines or body text.
- Never: Keep card subheadlines strictly under 16 words with zero bulleted lists inside cards.
- Never: Never mix font weights outside 400 and 600 or apply tight negative tracking that crowds system-ui numerals.

## Form

- Grid: Built on an 8px base unit following the measured spacing scale (4, 8, 12, 16, 24, 32, 48, 64px) with at least 24px vertical spacing between stacked card elements.
- Radii: Card containers 0px, CTA buttons 0px, Form inputs and pricing tables 0px, Maximum hairline tolerance on utility frames 2px
- Shadow: No drop shadows; define all visual boundaries with flat 1px #d9d9d9 Hairline Gray borders on a #ffffff canvas.
- Focus: 2px solid #000000 outline with a 2px #ffffff offset and 0px corner radius on all interactive elements.
- Restrict promotional and feature cards to 1 headline, 1 subheadline under 16 words, 1 primary #000000 CTA button, and 0 bullets with at least 24px vertical spacing.
- Structure API pricing pages in a fixed sequence: H1 title and value summary, usage pricing table with explicit currency units or contact form, feature comparison matrix, developer 'Try it free' code-preview block, and four-section footer (Q
- Maintain strict visual asset separation: flat single-weight Pictograms_2019_* SVGs for feature grids, stylized flat SVGs for workflow concepts, real API Developer Center code frames beside developer CTAs, and 500px-wide cover-cropped portra
- Keep all surfaces flat and square with 0px button radii, zero pill shapes, and generous whitespace matching the 78% #ffffff canvas ratio.

## Motion

- Utilitarian linear `linear`: Minimal hover and focus state shifts on links, borders, and CTA buttons; custom easing curves are prohibited until live marketing CSS is captured.
- Instant 0 ms: Section reveals, table updates, and security verification state swaps.
- State shift 120 ms: Subtle border-color or fill transitions on buttons and form controls.
- Animate only interactive state properties such as color, background-color, and border-color; never choreograph entrance animations or parallax scroll effects.
- Cards, pricing tables, and code blocks appear statically without sliding, scaling, or bouncing.
- Honor prefers-reduced-motion by setting all transition durations to 0ms.

## Voice

A calm, direct enterprise solutions architect who states capabilities and pricing plainly and backs every claim with verifiable evidence.

- Website & pricing pages: Direct second person ('you', 'your business', 'your customers') in plain declarative sentences.
- Developer portal & code blocks: Concise second-person technical guidance focused on working code, endpoints, and channel outcomes.
- Security & system notices: Neutral declarative statements explaining the verification step and reference ID without alarmism.
- Write headlines and body copy in plain declarative sentences with zero exclamation marks, superlatives, or action-heavy hype verbs.
- Pair concise two-part headlines (such as 'Big value. No surprises.') with a single clarifying sentence naming specific channels like RCS, SMS, WhatsApp, Voice, Video, or Email.
- Explain usage-based pricing, currency units, volume tiers, and separate carrier fees transparently with server-rendered defaults so raw template syntax never leaks.
- Connect every API capability directly to concrete business outcomes such as customer engagement, silent authentication, or fraud protection.
- Validate all company scale metrics, Gartner CPaaS rankings, and Ericsson network intelligence references against one centralized source of truth.
- Never say: disruptive, revolutionary, game-changing, cutting-edge, synergy, cheap, hype, best-in-class

- Pricing hero: "Big value. No surprises. Pay only for the SMS, RCS, WhatsApp, voice, and video traffic you use."
- Developer CTA: "Start with copyable Verify API code and pay only for successful verifications."
- Enterprise positioning: "As part of Ericsson, Vonage combines communications APIs, unified communications, contact centers, and mobile network intelligence on one platform."
- Error message: "Verification failed for this number. Confirm the country code and submit the request again."
- Security interstitial: "Vonage is verifying this connection before loading the page. Reference ID: a61d01698b979227."

## Not us

- Not an unbranded security screen: never expose browser-default #0000ee links or unstyled verification pages.
- Not hype-driven SaaS marketing: never use exclamation marks, superlatives, or buzzwords like 'disruptive' or 'game-changing'.
- Not a soft or decorative consumer interface: never use pill buttons, drop shadows, gradients, glassmorphism, or heavy 3D renders.
- Not a crowded feature card: never place bullet lists, multiple CTAs, or subheadlines over 16 words inside a card.
- Not careless technical publishing: never ship multiple H1s in pricing tables, unhydrated template variables, broken author avatars, or conflicting company statistics.
