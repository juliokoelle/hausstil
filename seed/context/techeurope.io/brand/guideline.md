# {Tech: Europe}: brand guideline

Version 1.1. Follow it for anything {Tech: Europe} shows to the outside world.

## Core

- Claim: "One ecosystem for the people shipping the future of European tech."
- Idea: An engineering-first command line where Europe's highest-ambition founders, engineers, and AI builders meet mid-build and ship without startup-scene theater.
- Register: between early command-line manuals and continental civic infrastructure. It takes raw monospace legibility and zero-ornament utility from early command-line manuals, paired with pan-European scale and permanence from continental civic infrastructure.

- **Execution**: Prioritizing working code, production AI, and shipped infrastructure over decks, cohorts, and talk. Flat monospace terminal frames, mid-build documentary photography, and copy anchored in concrete shipping metrics.
- **Density**: Putting Europe's most ambitious full-time technical builders and investors in the same room. Tight single-column ASCII layouts packed with direct utility, curated engineering roles, and live city events.
- **Directness**: Stripping away accelerator jargon, equity hooks, and inflated marketing superlatives. Single-weight 400 typography, sharp monochrome contrast, and declarative sentences that state plain facts.
- **Europe**: Rooting technical ambition across 38 European countries rather than imitating generic global hubs. Euro-glyph ASCII wordmarks, EU star arcs, European skyline silhouettes, and city-specific hubs from Lisbon to Tallinn.

- A raw command-line terminal where builders execute commands instead of clicking through marketing chrome.
- A continental network linking European tech hubs from Lisbon to Tallinn through monospace ASCII infrastructure.
- The Euro glyph (€) forged into structural display type, turning European identity into executable code.
- An open workshop floor where companies meet engineers mid-build rather than across an interview table.

Verdict: The monochrome ASCII terminal identity is unmistakably distinct, disciplined in its palette, and immediately credible to technical builders. However, implementation drift weakens the geometry: 10px CSS border-radii clash with sharp +---+ ASCII frames, 4.5% Inter and default sans-serif leak into form controls, and an anomalous 48px body line-height must be reset to 1.5.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Void Canvas `#09090b` | Serves as the full-bleed primary page background and dark text color on solid Terminal Green buttons. |  | #09090b | Never replace with pure black or light-mode canvases.; Never dilute with translucent overlays or background gradients. |
| Terminal Surface `#111114` | Provides a subtle elevated backdrop framing the hero Euro-glyph ASCII wordmark and isolated code blocks. |  | #111114 | Never use as the full-viewport page background.; Never pair with drop shadows or rounded card corners. |
| Terminal White `#ffffff` | Renders all primary copy, headings, underlined interactive links, ASCII box borders, EU stars, and monochrome partner logos. |  | #ffffff | Never use as a full-page canvas or solid content-card fill.; Never reduce opacity on interactive links or ASCII frames. |
| Muted Ash `#b6b6b7` | Indicates inactive or current navigation states and secondary non-interactive metadata labels. |  | #b6b6b7 | Never apply to clickable underlined links or primary body paragraphs.; Never combine with text-decoration: underline in navigation bars. |
| Shadow Slate `#27272a` | Draws low-contrast peripheral ASCII European city skylines and subtle secondary structural dividers. |  | #27272a | Never use for readable copy, form placeholders, or navigation labels.; Never fill UI buttons or input backgrounds with this tone. |
| Terminal Green `#22c55e` | Highlights primary call-to-action buttons and key action links sparingly across the monochrome interface. |  | #22c55e | Never pair solid #22c55e fills with #ffffff text; always pair with #09090b text.; Never apply to headings, ASCII art, borders, or decorative accents.; Never exceed 2% of total screen area. |

Ratio on a typical screen: Void Canvas (#09090b) 76%, Terminal Surface (#111114) 6%, Shadow Slate (#27272a) 7%, Terminal White (#ffffff) 8%, Muted Ash (#b6b6b7) 2%, Terminal Green (#22c55e) 1%.
- Never: Light-mode pages or #ffffff backgrounds.
- Never: Linear or radial color gradients, drop shadows, glassmorphism, or background grain.
- Never: Full-color or multi-tone partner and sponsor logos.
- Never: Terminal White (#ffffff) text placed on solid Terminal Green (#22c55e) button fills.
- Never: Any hues outside the six-color monochrome-plus-green token palette.

## Type

- Kode Mono (Primary & Exclusive UI, Editorial, and ASCII Face): Uniform character widths align ASCII box borders, Euro-glyph wordmarks, and copy onto a single terminal grid.
- Inter (Deprecated Legacy Body Fallback): Measured at 4.5% drift in legacy wrappers; prohibited in new layouts and scheduled for full replacement by Kode Mono.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Section Heading (H2) | 16px | 1.4 | 400 | Larger section labels, sub-brand titles, and standalone event headings. |
| Hero Statement (H1) | 14px | 1 | 400 | Primary single-line positioning claims and top-level terminal headings. |
| Body & Interactive UI | 14px | 1.5 | 400 | Paragraph copy, navigation links, inline ASCII section titles, form inputs, and action buttons. |
| Compact Metadata | 12px | 1.4 | 400 | Dense list metadata such as city hubs, event dates, and curated role tags. |
| Small Utility | 10px | 1.4 | 400 | Secondary annotations, fine print, and compact status labels. |
| ASCII Illustration | 8px | 1 | 400 | Dense Euro-glyph wordmarks, EU star clusters, and European skyline ASCII art. |

- Euro-glyph wordmark: Construct {Tech: Europe} from repeated € ASCII characters inside a #111114 dark block on #09090b.
- Inline dashed rules: Embed left-aligned section labels directly into hyphen dividers (e.g., ---- Upcoming events ----).
- Underlined navigation hierarchy: Render clickable links in #ffffff with text-decoration: underline and active/current nav items in #b6b6b7 with no underline.
- Pipe-separated partner strip: Place flat #ffffff monochrome partner logos in a horizontal row divided by monospace pipe (|) characters.
- Never: Never use weights above 400; establish hierarchy through ASCII framing, underlines, and vertical spacing instead of bold text.
- Never: Never allow Inter or browser-default sans-serif to leak into buttons, inputs, or embedded forms.
- Never: Never scale editorial headlines beyond 16px; rely on ASCII art blocks for hero visual weight.
- Never: Never alter letter-spacing away from normal, which breaks vertical alignment of ASCII box columns.
- Never: Never inherit oversized container line-heights onto paragraphs; enforce explicit 1.5 line-height (21px) on 14px body text.

## Form

- Grid: A 4px base unit (4, 8, 12, 16, 20, 24, 32, 48px) anchoring a single centered vertical column enclosed by dashed ASCII box borders (+, -, |).
- Radii: Primary CTA buttons and interactive links 0px, Form inputs and ASCII input boxes 0px, Content frames and terminal surfaces 0px, Legacy rounded elements (reset from 10px drift) 0px
- Shadow: Never used; all separation relies on #09090b versus #111114 surface contrast and 1-character ASCII line borders.
- Focus: 1px solid #22c55e square outline with 2px offset and 0px border-radius on dark surfaces, with no blur or outer glow.
- Enclose core page content inside a single centered column framed by +, -, and | ASCII borders in #ffffff.
- Divide vertical sections using full-width dashed ASCII horizontal rules carrying inline left-aligned titles.
- Anchor peripheral ASCII art (EU star arc top-left, #27272a European skylines along lower outer margins) outside the main column so text legibility is never obstructed.
- Frame email inputs and forms with open ASCII box borders rather than solid filled boxes or rounded UI chrome.

## Motion

- default `ease`: All hover color shifts, link state changes, and button focus transitions.
- default 300 ms: Single timing standard for interactive link, button, and input state transitions.
- Animate only color, border, and text-decoration state changes using the single 300ms ease curve.
- Never apply spring physics, bounce curves, parallax scrolling, or staged scroll-reveal animations.
- Keep ASCII wordmarks, structural box borders, EU stars, and city skylines completely static.

## Voice

A direct, unpretentious European staff engineer who skips the buzzwords, cites exact community numbers, and gets everyone in the room shipping.

- Website: Direct second-person ('you') to builders and partners, paired with first-person plural ('we') for the ecosystem.
- Hackathons & Events: Peer-to-peer second-person addressing engineers and technical founders as active collaborators mid-build.
- Partnerships & Recruiting: Plainspoken second-person focused on engineering talent density, hiring outcomes, and real product adoption.
- Newsletter: Crisp first-person plural dispatches rooted in specific European cities, live opportunities, and shipped work.
- Lead with concrete builder outcomes, numbers, and European cities (e.g., 38 countries, 586 curated roles, 12,000+ engineers, ~70% technical builders).
- Use crisp, utilitarian sentences focused on shipping products and production technical execution.
- State explicitly what {Tech: Europe} rejects (no equity, no cohort, no pitch days) rather than softening differentiation.
- Name specific technologies, cities, and community formats instead of writing in industry abstractions.
- Cut introductory preambles whenever a single declarative line or bullet point delivers the point.
- Never say: accelerator, cohort-based, pitch days, part-time, indie hacking, thought leadership, synergy, turnkey, disruptive

- Hero positioning: "One ecosystem for the people shipping the future of European tech."
- Residency differentiation: "We're not an accelerator. No equity, no program, no pitch days, no fixed cohort. Just a space where the right people show up and build."
- Partner value proposition: "You meet builders mid-build, not mid-interview."
- Empty events state: "No upcoming events listed yet. Subscribe for next dates across Berlin, Paris, London, and Stockholm."
- Form validation error: "Enter a valid email address to subscribe."
- Newsletter signup prompt: "Get news to your inbox: hackathons, curated engineering roles, and what builders across 38 countries are shipping."

## Not us

- Not a structured startup accelerator with equity takes, fixed cohorts, or choreographed pitch days.
- Not a gradient-heavy SaaS marketing site with 10px rounded cards, glassmorphism, or bouncy scroll animations.
- Not a casual part-time or indie-hacking hobby group; built for full-time technical founders and engineers.
- Not a corporate tech conference wrapped in buzzwords, thought-leadership panels, and full-color sponsor logos.
- Not a generic global network detached from Europe's 38-country ecosystem and local engineering hubs.
