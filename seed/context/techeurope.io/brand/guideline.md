# {Tech: Europe}: brand guideline

Version 1.6. Follow it for anything {Tech: Europe} shows to the outside world.

## Core

- Claim: "One ecosystem for the people shipping the future of European tech."
- Idea: A terminal-native European builder network uniting full-time engineers, technical founders, and AI companies where working code matters more than pitch theater.
- Register: between builder utility and technical polish. Takes the plain-text, anti-hype credibility of a builders' forum and pairs it with dark monochrome precision and high-ambition technical polish.

- **Shipping**: Working demos and production AI outrank slide decks, hype, and theoretical talk. Plain-text ASCII layouts with zero decorative chrome and copy built around concrete build outcomes.
- **Density**: Putting high-ambition technical founders and engineers (~70% of the community) in the same room mid-build. Tight single-column framing, curated partner strips, and direct numbers like 38 countries and 12,000+ engineers.
- **European**: Building global champions explicitly from European tech hubs rather than copying generic Valley framing. Euro (€) glyphs compiled into the ASCII wordmark, flanked by EU stars and European city skylines.
- **Directness**: Zero equity traps, zero corporate buzzwords, and clear statements of what the community is and is not. Flat 14px monospace hierarchy, sharp 0px geometry, and short declarative sentences.

- A dark command-line terminal where signal loads immediately without marketing chrome.
- The Euro (€) symbol compiled into ASCII typography, fusing European identity directly into source code.
- Low-contrast ASCII city skylines and EU stars framing the viewport like a continental network map in plain text.
- An open hardware-and-code workbench where builders show up early with spare adapters to debug before the deadline.

Verdict: The core identity is genuinely distinctive: the Euro-glyph ASCII wordmark, dashed +---+ framing, and disciplined #09090b/#ffffff monochrome canvas signal instant engineering credibility. Current implementation drifts in CSS details—4.5% Inter font leakage, an unstyled #000000 sans-serif Subscribe button default, a 48px inherited body line-height, and 10px border-radius fighting the square ASCII boxes. Locking all controls to 0px Kode Mono and enforcing strict restraint on Terminal Green (#22c55e) will make the system bulletproof across sub-brands.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Void Canvas `#09090b` | Primary full-bleed viewport background across all pages and text fill on solid #22c55e primary CTAs. |  | #09090b | Never swap for a light or white page canvas.; Never layer drop shadows or gradients over it. |
| Terminal Surface `#111114` | Subtle recessed backdrop framing the hero Euro-glyph ASCII wordmark block and isolated code-style panels. |  | #111114 | Never use as the primary full-viewport page background.; Never pair with rounded corners or glass blur. |
| Terminal White `#ffffff` | Primary text, headings, underlined interactive links, ASCII box borders, EU stars, and flat monochrome partner logos. |  | #ffffff | Never use as a full-page or card background.; Never place #ffffff text on solid #22c55e CTA fills. |
| Muted Ash `#b6b6b7` | Active/current navigation state (composite of #ffffffb3 on #09090b) and secondary metadata labels. |  | #b6b6b7 | Never underline active navigation items set in #b6b6b7.; Never use for primary body paragraphs or primary action links. |
| Shadow Slate `#27272a` | Low-contrast ambient ASCII European city skylines in outer margins and subtle non-interactive structural dividers. |  | #27272a | Never use for readable body copy, navigation, or form labels.; Never use as a primary frame border where #ffffff dashed ASCII rules belong. |
| Terminal Green `#22c55e` | Sparing high-priority accent reserved exclusively for primary call-to-action buttons and key action links. |  | #22c55e | Never apply to headings, body copy, ASCII skylines, or decorative borders.; Never pair #22c55e fills with #ffffff text; always use #09090b text on solid #22c55e. |

Ratio on a typical screen: Void Canvas (#09090b) 78%, Terminal Surface (#111114) 5%, Shadow Slate (#27272a) 7%, Terminal White (#ffffff) 7%, Muted Ash (#b6b6b7) 2%, Terminal Green (#22c55e) 1%.
- Never: Light-mode or #ffffff page backgrounds on core brand surfaces.
- Never: Linear or radial gradients, glassmorphism, glow effects, and grain textures.
- Never: Full-color or multi-tone partner and sponsor logos; all external marks must render in flat #ffffff.
- Never: Browser-default #000000 text on dark inputs or buttons (measured Subscribe button defect).
- Never: Decorative #22c55e highlights outside primary conversion CTAs.

## Type

- Kode Mono (Primary (headings, body, navigation, form controls, buttons, and ASCII art)): Aligns UI text, dashed box-drawing chrome, and Euro-glyph ASCII illustrations on a single strict monospace grid at weight 400.
- Inter (Deprecated legacy fallback (do not specify in new components)): Measured at 4.5% drift in utility wrappers; override all controls and embeds with Kode Mono, leaving sans-serif solely for unstyled third-party failure states.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Section Label (H2) | 16px | 1.4 | 400 | Larger secondary headers and emphasized standalone labels. |
| Primary Heading (H1) | 14px | 1 | 400 | Page titles and lead hero declarations within the flat terminal scale. |
| Body & Controls | 14px | 1.5 | 400 | Paragraphs, navigation links, inline dashed section titles, email inputs, and Subscribe/action buttons. |
| Small Meta | 10px | 1.4 | 400 | Micro metadata, timestamps, legal notes, and compact event specs. |
| ASCII Caption | 8px | 1 | 400 | Dense ASCII art blocks including the Euro-glyph wordmark, EU star arc, and city skyline silhouettes. |

- Euro-glyph ASCII wordmark set in 8px/1.0 Kode Mono using € glyphs and slash strokes inside a #111114 surface block.
- Inline dashed section rules embedding left-aligned 14px titles directly into monospace hyphens (e.g., '---- Upcoming events ----').
- Navigation state differentiation via #ffffff underlined interactive links versus #b6b6b7 un-underlined active/current routes.
- Partner logo strips rendered in flat #ffffff separated by monospace vertical pipe (|) characters.
- Never: Never use bold (500–900), thin (100–300), or italic styles; lock all Kode Mono text to weight 400.
- Never: Never set core page headings above 16px; rely on ASCII framing and whitespace rather than oversized display scales.
- Never: Never allow Inter or browser-default sans-serif on buttons, inputs, or embedded forms.
- Never: Never use inflated line-height (such as the measured 48px body anomaly) for vertical spacing; keep body at 1.5 (21px) and space with margins.

## Form

- Grid: 4px base unit (scale: 4, 8, 12, 16, 20, 24, 32, 48px) governing a centered single-column ASCII-framed layout over a full-bleed #09090b canvas.
- Radii: Primary ASCII content frame 0px, Form inputs & text fields 0px, Buttons & primary CTAs (resolves 10px CSS drift) 0px, Hero wordmark surface (#111114) 0px
- Shadow: None; never use drop shadows, glows, or blur layers—separate hierarchy strictly with #111114 tonal contrast and ASCII borders.
- Focus: 1px solid #ffffff outline (or #22c55e on primary CTAs) with 2px offset and 0px border-radius so keyboard focus remains razor-sharp on #09090b.
- Enclose all primary page content inside one centered column framed by dashed ASCII box-drawing characters (+, -, |).
- Divide vertical sections using full-width dashed ASCII horizontal rules with inline left-aligned titles rather than shaded cards.
- Place decorative ASCII art—EU stars top-left and #27272a European city skylines along lower edges—strictly in outer margins outside the reading frame.
- Construct form inputs as monospace ASCII boxes (+---+, |) paired inline with underlined text or #22c55e action buttons.

## Motion

- default `ease`: All hover, focus, link underline, and CTA state transitions.
- default 300 ms: Color, border, and opacity transitions on interactive controls.
- Animate only direct user-triggered states—link hover contrast, focus rings, and CTA fill/border shifts—at 300ms ease.
- Never animate scroll reveals, parallax skylines, or sliding entrances; render page content immediately like terminal output.
- Never apply spring physics, bounce curves, typing gimmicks, or continuous loops to ASCII illustrations or logo rows.

## Voice

A direct European engineer who shows up early with spare adapters, speaks in concrete numbers, and cares about working demos over hype.

- Website: Direct second person ('you') paired with builder-first 'we' speaking for the {Tech: Europe} team.
- Newsletter & event drops: Concise peer-to-peer second person anchored in specific cities, dates, and headcounts.
- Partner & recruiting outreach: Plainspoken B2B second person speaking directly to engineering leaders and founders without sales preamble.
- Lead with verifiable builder numbers, cities, and formats (e.g., 38 countries, ~70% technical builders, 586 curated roles, Berlin).
- Write short declarative sentences; delete introductory fluff whenever one line carries the facts.
- Anchor every offer in hands-on execution—shipping software, applied and agentic AI, working demos—rather than networking talk.
- State explicit boundaries cleanly when rejecting industry clichés (e.g., 'No equity, no program, no pitch days, no fixed cohort.').
- Ground framing in Europe and its specific city hubs instead of generic global startup language.
- Never say: accelerator, cohort-based, pitch days, part-time, indie hacking, thought leadership, synergy, turnkey, disruptive

- Homepage hero: "One ecosystem for the people shipping the future of European tech."
- Partner value proposition: "You meet builders mid-build, not mid-interview."
- The Sandbox positioning: "We're not an accelerator. No equity, no program, no pitch days, no fixed cohort. Just a space where the right people show up and build."
- Empty events state: "No upcoming events listed yet. Leave your email above for the next Berlin, Paris, or London build."
- Input validation error: "Enter a valid email address to receive upcoming hackathon dates and role drops."
- Newsletter confirmation: "Subscribed. Expect concrete event dates, curated engineering roles, and European build updates."

## Not us

- Not a startup accelerator—no equity takes, fixed cohorts, structured curricula, or demo-day pitch theater.
- Not a glossy AI SaaS landing page—no purple gradients, glassmorphic cards, 3D blobs, or pill-shaped floating buttons.
- Not corporate conference filler—no 'thought leadership' panels, buzzword keynotes, or sponsor fluff.
- Not a part-time hobbyist club—built strictly for full-time, high-ambition technical founders and engineers shipping production systems.
- Not a generic Silicon Valley copycat—explicitly anchored in Europe's 38-country ecosystem, city hubs, and Euro-glyph visual vernacular.
