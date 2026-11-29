# Tavily: brand guideline

Version 1.2. Follow it for anything Tavily shows to the outside world.

## Core

- Claim: "Connect your AI agents to the web"
- Idea: The calm, verifiable web access layer that feeds production AI agents fresh, structured facts from the live internet.
- Register: between Warm editorial daylight and Production engineering rigor. It takes paper-like spaciousness and natural photography from editorial print, and pairs them with neutral grotesk typography, monospaced endpoints, and benchmark-driven specificity from systems engineering.

- **Grounding**: Agents reason over verified live web facts instead of stale weights or hallucinations. Daylight Warm Ivory canvases, natural landscape photography, and benchmark-backed copy.
- **Precision**: Raw web pages become cleaned, structured, chunked data in one predictable API call. Suisse Intl paired with Suisse Intl Mono, lowercase slash eyebrows, and explicit endpoint tabs.
- **Calm**: Production retrieval infrastructure operates with quiet reliability rather than theatrical hype. Zero exclamation marks, restrained Pine Teal accents, and generous Warm Ivory breathing room.
- **Protection**: Every request passes through security, privacy, and content validation before reaching a model. Direct technical disclosures on PII blocking, prompt-injection defense, and transparent credit pricing.

- Three diverging white arrows inside a rounded dark square suggest one API request branching cleanly across live web paths.
- A sunlit winding road through soft-focus green hills dissolves upward into warm ivory paper, framing the open web as clear terrain rather than dark cyberspace.
- A frosted-glass prompt pane floating over daylight turns a complex retrieval stack into a transparent window onto live data.
- Tactile beveled pill buttons echo precision hardware switches built for daily engineering work.

Verdict: Tavily's Warm Ivory canvas, soft daylight landscape hero, and tactile beveled pills stand out sharply against the dark-mode neon tropes of AI infrastructure. However, small implementation leaks erode that discipline: system Arial appears on the hero Copy setup prompt button, near-duplicate ivory (#fefcf5) and dark charcoal (#211f1e) hexes split surface tokens, radii drift between 100px/999px and 18px/20px, and unused saturated hues sit in global :root variables. Consolidating tokens and enforcing Suisse Intl on every control will lock in a genuinely distinctive technical identity.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Warm Ivory `#fffcf6` | Serves as the primary page canvas, header background, and inverse text ink on dark buttons and pills. |  | #fffcf6 | Never substitute pure #ffffff or drift hex #fefcf5 for the page canvas.; Never use Warm Ivory text on Sage Mist (#81b09a) or Soft Stone (#f7f7f5). |
| Soft Stone `#f7f7f5` | Separates secondary cards, subtle containers, and low-contrast content sections from the Warm Ivory canvas. | #f7f7f5 |  | Never use Soft Stone as the primary full-page background.; Never rely on Soft Stone alone without a 1px Parchment Tint (#eaeae2) border where clear containment is needed. |
| Warm Charcoal `#3c3a39` | Carries all primary body copy, headings, header navigation links, and secondary button labels on light grounds. | #3c3a39 |  | Never substitute pure #000000 for body copy or headings.; Never place Warm Charcoal text on Obsidian Ink (#1f1e1e) surfaces. |
| Obsidian Ink `#1f1e1e` | Anchors the Tavily wordmark, active segmented endpoint pills, and high-contrast dark interface controls. | #1f1e1e |  | Never use drift hex #211f1e in place of #1f1e1e.; Never flood entire marketing sections with Obsidian Ink. |
| Pine Teal `#5f8072` | Highlights the accent CTA button and the closing destination phrase of the two-tone hero display headline. | #5f8072 | #81b09a | Never use Pine Teal for body paragraphs or standard navigation links.; Never apply Pine Teal to more than one headline phrase or one accent CTA per viewport. |
| Sage Mist `#81b09a` | Fills the top benchmark announcement bar, text selection highlights, and light botanical accents. | #81b09a | #81b09a | Never set small light-colored text on a Sage Mist background; pair it with Warm Charcoal (#3c3a39) or Obsidian Ink (#1f1e1e).; Never use Sage Mist as a card background across marketing grids. |
| Parchment Tint `#eaeae2` | Draws 1px hairline borders, header dividers, and muted hover tints on ivory surfaces. | #eaeae2 |  | Never use Parchment Tint for readable text or primary icons.; Never pair Parchment Tint with harsh cool-gray borders. |

Ratio on a typical screen: Warm Ivory (#fffcf6) 76%, Soft Stone (#f7f7f5) & Parchment Tint (#eaeae2) 10%, Warm Charcoal (#3c3a39) 7%, Obsidian Ink (#1f1e1e) 4%, Pine Teal (#5f8072) & Sage Mist (#81b09a) 3%.
- Gradient Primary Charcoal Button: Primary CTA pill buttons such as Start for free and Log in, paired with a 1px inset top highlight.
- Gradient Teal Action Button: Header and sales accent CTA pill buttons such as Contact, capped at one per header or CTA group.
- Gradient Secondary Ivory Button: Secondary tactile pill buttons such as Copy setup prompt on light or frosted surfaces.
- Never: Pure #ffffff page backgrounds or pure #000000 body copy.
- Never: High-saturation :root utility colors (#2677ff, #ff272d, #fdc211, #ff7300, #f49eff) on marketing UI surfaces, buttons, or cards.
- Never: Near-duplicate drift tokens (#fefcf5 and #211f1e) outside canonical #fffcf6 and #1f1e1e.
- Never: Dark-mode landing pages with glowing neon cyan, electric purple, or sci-fi grid backdrops.
- Never: Multi-hue rainbow gradients on headlines, cards, or interactive widgets.

## Type

- Suisse Intl (heading and body): Provides crisp Swiss grotesk structure at weight 500 for headlines and calm, neutral legibility at weight 400 for body copy and controls.
- Suisse Intl Mono (mono): Matches Suisse Intl proportions while clearly distinguishing API endpoints, code blocks, slash eyebrows, and compact technical labels.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Display | 80px | 1 | 500 | Primary hero headline only, set with -1.5px letter-spacing. |
| H1 | 56px | 1.05 | 500 | Secondary landing page titles and major product page headers. |
| H2 | 42px | 1.1 | 500 | Primary section headings across marketing and benchmark pages. |
| H3 | 24px | 1.2 | 500 | Feature card titles, benchmark callout headers, and subsection titles. |
| Body | 16px | 1.5 | 400 | Default prose paragraphs, hero subheadlines, and primary button labels. |
| Small | 14px | 1.3 | 400 | Top navigation links, announcement banner copy, and segmented endpoint tabs. |
| Caption | 13px | 1.4 | 400 | Suisse Intl Mono slash eyebrows, endpoint parameters, and technical metadata (10px–13px). |

- Two-tone Display hero headline: opening clause in Warm Charcoal (#3c3a39) and closing destination phrase in Pine Teal (#5f8072).
- Lowercase slash-prefixed section eyebrows (e.g., /benchmarks, /customers) set in Suisse Intl Mono at 13px.
- Announcement bar benchmark links set at 14px in dark ink on Sage Mist (#81b09a) with a 1px underline and trailing right arrow.
- Segmented API mode tabs (search, extract, crawl, research) set in lowercase 14px inside a pill container with Warm Ivory (#fffcf6) text on active Obsidian Ink (#1f1e1e).
- Never: Never allow system Arial or browser default sans-serif to render on buttons, inputs, or UI chrome.
- Never: Never exceed weight 500 for headings; establish hierarchy through scale and whitespace rather than heavy bolding.
- Never: Never set marketing headlines or pill button labels in all-caps.
- Never: Never tighten body line-height below 1.5 or loosen Display line-height above 1.05.

## Form

- Grid: 4px base spacing unit (4, 8, 12, 16, 24, 32, 48, 64px scale) anchored to a 1440px max-width desktop container with 64px horizontal page gutters and an 89px navigation header.
- Radii: Small icons, tags & code badges 4px, Medium inputs & dropdown panels 10px, Cards & frosted-glass hero widgets 20px, CTA buttons & segmented endpoint tabs 999px
- Shadow: Use soft warm shadows built from rgba(11, 9, 7, ...) paired with a 1px top inset highlight (rgba(255, 255, 255, 0.18) on dark pills; #ffffff on ivory pills) strictly on tactile pill buttons and floating frosted-glass widgets; flat cards use
- Focus: 2px solid Pine Teal (#5f8072) focus-visible outline offset 2px outside the element, inheriting the control's exact border-radius.
- Maintain fluid vertical section spacing of clamp(28px, 2vw + 19px, 48px) and at least 24px internal padding on all cards.
- Keep the 89px header single-row on Warm Ivory (#fffcf6) with unobstructed horizontal breathing room around the dark Tavily logo.
- Dissolve soft-focus daylight landscape photography seamlessly upward into #fffcf6 behind frosted-glass interactive widgets (#fffcf666 fill, 1px light border, 20px radius).
- Eliminate sharp 90-degree corners on cards and controls, and standardize drifted 5px, 18px, and 100px radii onto 4px, 20px, and 999px.

## Motion

- default `ease`: Pill button hover transitions, link underlines, and subtle surface color shifts.
- standard `cubic-bezier(0.4, 0, 0.2, 1)`: Segmented endpoint tab switches, active pill movement, and navigation dropdowns.
- decelerate `cubic-bezier(0.22, 1, 0.36, 1)`: Interactive result panel reveals, drawers, and larger content expansions.
- fast 150 ms: Micro-feedback on icon hover, copy confirmation, and banner dismiss clicks.
- base 200 ms: Primary and secondary button hover states, tab switches, and menu toggles.
- medium 400 ms: Frosted widget query response reveals and modal transitions.
- slow 600 ms: Large section entrances and multi-panel benchmark view transitions.
- Interactive controls snap cleanly in 150–200ms with zero elastic overshoot or bounce.
- The 89px header, Sage Mist announcement bar, and hero landscape backdrop remain visually stable without aggressive parallax or continuous ambient loops.
- Endpoint tab changes animate within the fixed frosted widget frame so surrounding copy never jumps.
- Respect prefers-reduced-motion by replacing 400–600ms panel motion with instant opacity updates.

## Voice

A calm staff retrieval engineer explaining production web-access architecture with verified benchmarks instead of sales hype.

- Website: Direct second-person ('your AI agents', 'your agent') centered on concrete developer outcomes.
- Docs & API Reference: Concise imperative second-person instructions naming exact endpoints, parameters, and response shapes.
- Benchmarks & Releases: Measured first-person plural ('Today we’re introducing') backed immediately by evaluation tasks and rankings.
- Enterprise & Security: Declarative third-person system statements detailing privacy, PII blocking, and validation layers.
- Write neutral, declarative sentences under 16 words with zero exclamation marks and zero superlatives.
- Introduce major sections with brief lowercase slash-prefixed eyebrows such as /benchmarks and /customers.
- Keep card subtext to a single sentence of at most 12 words and avoid decorative bullet lists.
- Use exact engineering terms—retrieval stack, structured chunks, predictable latency, PII leakage, prompt injection, and endpoint names—rather than vague marketing abstractions.
- Anchor capability claims to verifiable benchmarks, customer time savings, or explicit monthly credit allowances.
- Describe AI agents as software systems requiring accurate web data; never anthropomorphize them.
- Never say: revolutionary, disruptive, game-changing, synergy, magic, magical, turnkey, world-class, next-generation

- Hero subheadline: "One secure API for real-time web access."
- Endpoint summary: "Extract cleaned full-page markdown from target URLs in one API call."
- Security callout: "Validation layers block PII leakage, prompt injection, and malicious sources before ingestion."
- Benchmark banner: "Tavily ranks first among nine providers on the Company Search Benchmark."
- Rate limit error: "Monthly credit limit reached. Upgrade your plan or wait for the next cycle."
- Empty prompt widget: "Enter a query to inspect structured, chunked results from the live web."

## Not us

- Not a dark-mode sci-fi AI brand built on glowing neon grids, electric cyan accents, or abstract 3D neural renders.
- Not a hype-driven marketing voice that uses exclamation marks, breathless superlatives, or calls retrieval 'magical'.
- Not a raw HTML scraper that dumps noisy links onto models without cleaning, chunking, and content validation.
- Not a cluttered enterprise interface crowded with saturated rainbow badges, sharp 90-degree tables, or competing CTAs.
- Not an anthropomorphic AI persona; agents are software systems grounded by live, verifiable web data.
