# Cortea: brand guideline

Version 1.2. Follow it for anything Cortea shows to the outside world.

## Core

- Claim: "Transform the way you audit"
- Idea: Cortea is the traceable, methodology-first AI quality layer that strengthens audit consistency and defensibility while keeping judgment firmly with the auditor.
- Register: between Financial broadsheet print and Regulated working paper. It pairs the quiet editorial authority and warm paper stock of serious financial journalism with the strict hierarchy, citation discipline, and zero-ornament clarity of a statutory audit file.

- **Traceability**: Every AI-flagged finding must link cleanly from source document to standard citation with an inspectable logic path. White Box UI previews displaying exact figure checks, IAS/IFRS citations, and line-by-line review trails instead of opaque scores.
- **Control**: Certified auditors own methodology, professional judgment, and final sign-off; agents assist review rather than automate decisions. Calm editorial portraits of experienced auditors staged with equal visual weight beside structured software checks.
- **Secrecy**: Engagement confidentiality and GDPR compliance are architectural guarantees, with strict isolation and zero model training on client data. Restrained institutional surfaces in Paper Ivory, Audit Forest, and Ledger Navy paired with plain-spoken legal precision.
- **Precision**: Audit quality depends on small numerical and disclosure discrepancies caught consistently before sign-off. Regular-weight Tiempos Text headlines, 1px 10% Charcoal Ink hairlines, sharp 0px media frames, and tabular ABCDiatype Mono figures.

- The bisected lowercase C emblem acts as a verification rule cutting cleanly through a circle, signaling balance and alignment.
- The fine horizontal-lined circular watermark recalls ruled audit working papers examined line by line.
- The White Box architecture functions as an open glass ledger where every output traces directly back to source evidence.
- Side-by-side 0px frames of human portraits and annotated financial statements mirror a partner's desk where judgment meets proof.

Verdict: The core visual system is unusually disciplined for an AI company: regular-weight Tiempos Text, three warm paper surfaces, sharp 0px editorial framing, and verifiable financial UI previews earn immediate credibility with audit partners. However, implementation has drifted through duplicate near-black tokens (#21211f, #1f1d1e), cool gray overlays and default third-party blue (#007aff), a broken sans-serif fallback on Tiempos Text, and fractional card radii (6.08px, 10.08px). Tightening token hygiene will bring the codebase up to the standard of the art direction.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Charcoal Ink `#151514` | Anchors primary headlines, core body copy, the wordmark, primary CTA fills, and 10% opacity structural hairlines. | #151514 |  | Never substitute near-blacks such as #21211f, #1f1d1e, or #000000.; Never place Charcoal Ink text on Audit Forest or Ledger Navy surfaces. |
| Audit Forest `#193c24` | Carries the top institutional announcement bar and deep editorial brand accent panels. | #193c24 |  | Never use Audit Forest as a default CTA button fill.; Never pair Audit Forest with Graphite Muted text. |
| Ledger Navy `#163449` | Provides deep slate-blue institutional feature panels and secondary editorial accent surfaces. | #163449 |  | Never replace Ledger Navy with bright tech blues or default library blue (#007aff).; Never use Ledger Navy for body copy or navigation links. |
| Paper Ivory `#fdfcf8` | Serves as the default page canvas, header background, and high-contrast inverted text on dark surfaces. |  | #fdfcf8 | Never replace Paper Ivory with pure white (#ffffff) for page canvases.; Never tint Paper Ivory with cool gray overlays. |
| Warm Stone `#f1f0ed` | Differentiates secondary full-width content bands and hover fills for secondary outline buttons. | #f1f0ed |  | Never use Warm Stone for text.; Never mix Warm Stone with cool grays like #ebebeb. |
| Parchment Beige `#f6f1e0` | Highlights tertiary warm editorial callout sections without resorting to boxed shadows. | #f6f1e0 |  | Never use Parchment Beige for primary navigation or interactive button fills.; Never stack Parchment Beige directly adjacent to cool white cards. |
| Graphite Muted `#5b5a58` | Sets secondary body paragraphs, hero lead subcopy, metadata, and primary CTA hover states. | #5b5a58 |  | Never use Graphite Muted on dark #151514, #193c24, or #163449 backgrounds.; Never use Graphite Muted for primary H1 or H2 headlines. |

Ratio on a typical screen: Paper Ivory (#fdfcf8) 55%, Warm Stone (#f1f0ed) & Parchment Beige (#f6f1e0) 22%, Charcoal Ink (#151514) 12%, Graphite Muted (#5b5a58) 6%, Audit Forest (#193c24) & Ledger Navy (#163449) 5%.
- Never: Pure white (#ffffff) page canvases or cool gray surfaces (#ebebeb, #f8f8f8) that break the warm paper temperature.
- Never: Duplicate near-black tokens (#21211f, #1f1d1e, #2f2b2d) competing with Charcoal Ink.
- Never: Unstyled third-party accent blues such as #007aff.
- Never: Gradients, glassmorphism, glow effects, or translucent blurred backdrops.
- Never: Neon purples, electric cyans, or dark-mode sci-fi AI color schemes.

## Type

- Tiempos Text (Editorial display headings (H1 and H2)): Regular-weight serif proportions bring broadsheet authority and calm permanence to major audit claims, with fallback '"Palatino Linotype", Georgia, serif'.
- ABC Diatype (UI subheadings (H3), body copy, navigation, and controls): Neutral grotesque geometry keeps dense regulatory copy, navigation, and workflow UI crisp and legible at 13px–20px, with fallback 'Arial, sans-serif'.
- ABCDiatype Mono (Tabular audit figures, standard citations, and sparse technical tags): Fixed-width numerals align financial discrepancies and standard references like ISA 315 or IAS 10 cleanly, with fallback 'ui-monospace, SFMono-Regular, monospace'.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Display (H1) | 60px | 1.1 | 400 | Primary hero headlines in Tiempos Text at -0.02em letter-spacing, Charcoal Ink. |
| Heading (H2) | 36px | 1.15 | 400 | Section headings and editorial statements in Tiempos Text at -0.02em letter-spacing. |
| Subheading (H3) | 20px | 1.15 | 500 | Feature titles, card headers, and workflow stage labels in ABC Diatype at 0em tracking. |
| Body | 16px | 1.5 | 400 | Default paragraph copy, hero lead subcopy, top navigation links, and CTA labels in ABC Diatype. |
| Small | 13px | 1.45 | 400 | Captions, announcement bar links, legal notes, and secondary UI labels in ABC Diatype. |
| Mono Reference | 13px | 1.45 | 400 | Sparse tabular audit amounts, finding counts, and standard references in ABCDiatype Mono. |

- Tight display tracking (-0.02em) applied exclusively to Tiempos Text H1 and H2 headlines.
- Two-tone editorial lockups pairing a Charcoal Ink (#151514) Tiempos Text headline with a Graphite Muted (#5b5a58) single-sentence ABC Diatype lead.
- Tabular lining figures in ABCDiatype Mono whenever financial amounts or check counts appear inside product UI previews.
- Sentence-case capitalization across all headings, navigation items, and buttons to preserve conversational calm.
- Never: Never apply bold (600–700) weights or faux-bold styling to Tiempos Text.
- Never: Never list a sans-serif fallback in the Tiempos Text font stack; end strictly in Georgia, serif.
- Never: Never set body paragraphs, navigation, or editorial headlines in ABCDiatype Mono.
- Never: Never rely on browser default body typography; declare ABC Diatype at 16px directly on the body element.
- Never: Never use all-caps display headlines or exclamation marks in any typographic level.

## Form

- Grid: Built on a 4px base unit (scale: 8, 12, 16, 24, 36, 48, 64, 80, 112, 160px) inside a 1440px max-width container with 36px desktop outer margins, a 64px header, and 80px–160px vertical section padding.
- Radii: Hero media panels & editorial photographs 0px, Small inline tags & UI badges 6px, Embedded product UI preview cards 10px, Large interactive surface containers 16px, Primary & secondary CTA buttons 9999px
- Shadow: Use a single downward elevation shadow (0px 12px 16px -8px rgba(21, 21, 20, 0.15)) exclusively under floating product UI previews staged on matte backdrops; never apply drop shadows to layout cards, photos, or buttons.
- Focus: 2px solid #151514 outline with 2px offset on Paper Ivory, Warm Stone, and Parchment Beige surfaces; 2px solid #fdfcf8 outline with 2px offset on Charcoal Ink, Audit Forest, and Ledger Navy surfaces.
- Separate full-width page bands using Paper Ivory (#fdfcf8), Warm Stone (#f1f0ed), and Parchment Beige (#f6f1e0) plus 1px 10% Charcoal Ink hairlines rather than heavy borders.
- Keep primary and secondary CTA buttons at 48px height and full-pill radius, contrasting deliberately against sharp 0px editorial photo and hero media frames.
- Maintain at least 36px internal padding on content cards, zero bullet lists in summary cards, and single-sentence subcopy under 16 words.
- Eliminate fractional pixel radii (such as 6.08px or 10.08px) by locking every rounded UI element strictly to 6px, 10px, 16px, or 9999px.

## Motion

- standard `ease`: All button fills, link states, component disclosures, and navigation menus.
- fast 100 ms: Micro-interactions such as link color shifts, chevron rotations, and border highlights.
- base 200 ms: Primary and secondary CTA hover transitions between #151514, #5b5a58, and #f1f0ed.
- moderate 300 ms: Tab switches, accordion panels, and embedded UI preview state transitions.
- menu 400 ms: Header dropdowns and responsive navigation drawer open/close transitions.
- Animate only opacity, color, border-color, and short directional height/transform changes needed to communicate state.
- Never use spring physics, overshoot bounce curves, or elastic micro-animations.
- Never apply continuous ambient motion, parallax scrolling, or floating hover effects to UI previews or portraits.
- Disable all non-essential transitions immediately when prefers-reduced-motion is enabled.

## Voice

A senior technical audit partner reviewing a file before sign-off: calm, exact, transparent, and accountable to the standard.

- Website: Direct second person ('you', 'your firm') paired with institutional first person plural ('we', 'Cortea').
- Product UI: Impersonal, objective findings stating the figure, discrepancy, and governing standard without chatty pronouns.
- Sales & Pilot Briefs: Peer-to-peer professional register addressing partners and directors by workflow, methodology, and risk.
- Security & Legal: Plain, unambiguous declarative commitments citing GDPR, engagement boundaries, and professional secrecy.
- Lead with audit quality, consistency, reviewability, and professional secrecy before mentioning speed or hours saved.
- Ground every claim in concrete standards and workflows such as ISA (UK) 315, IFRS, IAS 10, trial balances, and disclosure checks.
- State clearly that auditors retain control, professional judgment, and sign-off responsibility.
- Keep hero and card subcopy to one plain, matter-of-fact declarative sentence under 16 words.
- Use zero exclamation marks, hype adjectives, superlatives, or promotional startup slang.
- Explain AI strictly as White Box review support with a verifiable logic path from source data to finding.
- Never say: replace auditors, autonomous sign-off, black-box AI, off-the-shelf, general-purpose model, AI magic, zero-touch audit, game-changing, effortless, revolutionary

- Hero subcopy: "Use purpose-built AI agents grounded in auditing standards to increase audit quality, consistency, reviewability."
- White Box positioning: "We believe in "White Box" AI. In a regulated world, results without a trail are useless."
- Product finding alert: "Dividend recognition incorrect: proposed dividend is not a liability under IAS 10 (non-adjusting event). Actual: £4.7m. Expected: £nil."
- Data confidentiality guarantee: "Client data never crosses engagement boundaries and is never used to train AI models."
- Pilot call to action: "Start with a controlled pilot using your firm's real working papers and review methodology."
- Empty or missing file error: "Trial balance missing for period ending 31 December. Upload the source file to run cross-checks."

## Not us

- Not a dark-mode, neon-lit, sci-fi AI startup promising autonomous magic or zero-touch audits.
- Not a generic off-the-shelf chatbot wrapped in cool SaaS grays, stock gradients, and cheerful exclamation marks.
- Not a replacement for certified auditors or a black box that outputs conclusions without citing source figures and standards.
- Not cluttered marketing decks packed with bullet lists, promotional superlatives, or glossy 3D illustrations.
- Not a loose token kit where near-blacks, cool whites, default library blues, and fractional radii creep into production.
