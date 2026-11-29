# Raycast: brand guideline

Version 1.0. Follow it for anything Raycast shows to the outside world.

## Core

- Claim: "Your shortcut to everything."
- Idea: Eliminate desktop friction by turning every daily tool, script, and AI workflow into an instant, keyboard-first command.
- Register: between native desktop craft and dark-mode discipline. Takes tactile ergonomics and native operating-system craft and pairs them with obsidian dark-mode discipline and developer-first speed.

- **Fast**: Software should respond at the speed of a keystroke so you never break flow or reach for the trackpad. 200ms snappy-out transitions, concise 3–6 word headlines, and immediate command-bar demos.
- **Simple**: Complexity lives under the hood; the interface stays calm, focused, and legible at a glance. At least 50% open #07080a canvas, two type families, and single-column hero hierarchy.
- **Delightful**: Small tactile details—from mechanical keycap shadows to crisp hairline borders—make daily work feel crafted. Sculpted dark hardware metaphors, grainy diagonal #ff6363 light beams, and human, low-ego microcopy.
- **Extensible**: Power users and engineering teams treat their launcher as a programmable workbench, not a closed box. GeistMono CLI install hints, concrete extension examples, and developer-native documentation.

- Diagonal red light beams slicing across obsidian darkness, illustrating a literal ray cast around a solid geometric block.
- A sculpted mechanical keycap waiting beneath your fingertips, ready to fire before your hand moves to a mouse.
- A single dark command bar cutting straight through cluttered desktop windows to execute a task in place.
- An engineer's precision workbench where custom scripts, native extensions, and AI tools sit one shortcut apart.

Verdict: The visual signature is immediately recognizable: grainy diagonal #ff6363 light streaks on pure #07080a, an inverted #e6e6e6 keycap CTA, and unified 200–400ms mechanical motion give Raycast unmistakable shelf presence. However, production CSS has drifted across near-duplicate dark backgrounds, off-token reds, mixed monospace stacks, stray 10–11px corner radii, and an inverted h2/h3 heading scale. Tightening every surface, radius, and type level back to the core tokens turns a strong homepage into an airtight system.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Obsidian Base `#07080a` | Default full-bleed page background providing deep dark-mode contrast across every viewport. |  | #07080a | Never substitute near-black off-palette grays for page canvases.; Never use as body text ink on inverted buttons; use #2f3031 instead. |
| Carbon Frame `#1b1c1e` | Elevated dark container fill and crisp 1px outer ring shadow framing UI panels, cards, and keycaps. |  | #1b1c1e | Never use as the primary page background.; Never stack heavy blurred drop shadows behind #1b1c1e panels. |
| Raycast Red `#ff6363` | Signature brand accent reserved for the logo mark, diagonal hero light beams, keyboard focus borders, and emphasized links. |  | #ff6363 | Never flood large UI panels or primary download buttons with flat #ff6363 fills.; Never set multi-sentence body paragraphs in #ff6363.; Never drift to alternate coral or crimson red hex values. |
| Keycap Silver `#e6e6e6` | High-contrast inverted surface reserved exclusively for primary Download CTA buttons on dark backgrounds. |  | #e6e6e6 | Never use as a full-page or section background.; Never pair with #ffffff or #9c9c9d text; always pair with #2f3031. |
| Pure White `#ffffff` | Primary foreground ink for headlines, the Raycast wordmark, and active command list items on dark surfaces. |  | #ffffff | Never use as a page canvas or solid button fill.; Never place on #e6e6e6 buttons. |
| Slate Silver `#9c9c9d` | Secondary foreground ink for navigation links, supporting descriptions, and GeistMono technical metadata. |  | #9c9c9d | Never use for primary display headlines or active command rows.; Never place on #e6e6e6 surfaces where contrast fails. |
| Graphite Ink `#2f3031` | Primary button label ink on #e6e6e6 CTAs and subtle structural borders dividing dark containers. | #2f3031 | #2f3031 | Never use as body text on #07080a or #1b1c1e backgrounds.; Never use for interactive focus rings; reserve focus states for #ff6363. |

Ratio on a typical screen: Obsidian Base (#07080a) 62%, Carbon Frame (#1b1c1e) and Graphite Ink (#2f3031) 18%, Pure White (#ffffff) and Slate Silver (#9c9c9d) 10%, Raycast Red (#ff6363) 7%, Keycap Silver (#e6e6e6) 3%.
- Gradient Raycast Diagonal Beam: Grainy diagonal light streaks fading from #ff6363 into #07080a behind hero and major section headers only; UI cards and buttons stay flat.
- Never: Light-mode white or pale-gray marketing page backgrounds.
- Never: Flat #ff6363 primary CTA buttons or large red background blocks.
- Never: Multi-color purple, blue, or cyan AI cliché gradients.
- Never: Near-duplicate off-palette dark grays or shifted red tokens outside the 7-color palette.
- Never: Heavy outer drop shadows or frosted rainbow glassmorphism over dark panels.

## Type

- Inter (heading and body): Neutral, high-legibility geometric grotesque that keeps display headlines sharp at 64px and dense productivity UI effortless to scan at 14px.
- GeistMono (mono): Crisp technical monospace that visually separates keyboard shortcuts, CLI commands, and system requirements from marketing prose.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Hero H1 | 64px | 1.1 | 600 | Centered hero headlines limited to 3–6 words in #ffffff. |
| Section H2 | 32px | 1.2 | 600 | Major section titles establishing strict descending hierarchy above H3. |
| Feature H3 | 24px | 1.25 | 500 | Feature block headings and primary card titles with 0.2px tracking. |
| Subhead H4 | 20px | 1.25 | 500 | Secondary card headers, list group labels, and modal headings with 0.2px tracking. |
| Body | 18px | 1.5 | 400 | Hero lead paragraphs (max two lines) and editorial product descriptions. |
| UI / Nav | 14px | 1.4 | 500 | Floating header links in #9c9c9d and primary #e6e6e6 CTA labels in #2f3031. |
| Mono Caption | 13px | 1.4 | 400 | GeistMono OS requirements, Homebrew install links, and shortcut hints in #9c9c9d. |

- Tight two-line centered Hero H1 in #ffffff layered directly over the grainy #ff6363 diagonal light beam.
- Single-line GeistMono utility metadata beneath primary download CTAs using pipe dividers (e.g., Install via Homebrew | Download V1).
- Keycap shortcut tokens set in 13px GeistMono inside 6px-radius #1b1c1e chips bordered by #2f3031.
- High-contrast inverted button labels set in 14px Inter weight 500 #2f3031 over #e6e6e6.
- Never: Never introduce third-party monospace stacks, system UI sans overrides, or decorative serif fonts; stay strictly on Inter and GeistMono.
- Never: Never let H3 render larger than H2; enforce a strictly descending scale from 64px to 13px.
- Never: Never exceed 6 words on Hero H1 or two lines on hero lead copy.
- Never: Never set body copy in all-caps or extended passages in #ff6363.

## Form

- Grid: 8px base unit (4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 80, 96, 112, 168, 224px) inside a centered 1204px content container (1280px max) with 32px grid gaps.
- Radii: Keycaps, shortcut tags, and small inputs 6px, Primary CTA buttons and command list rows 8px, Feature cards and UI panels 12px, Floating navigation bar and product showcase frames 16px, Status pills and compact badges 9999px
- Shadow: Use flat hairline separation on UI panels—1px translucent #ffffff border at 10% opacity paired with a crisp 1px #1b1c1e outer ring—and reserve sculpted inset highlights and tight dark shadows exclusively for tactile hardware keycap graphics
- Focus: 2px solid #ff6363 outline with a 2px offset against #07080a so keyboard navigation remains immediately visible across every interactive element.
- Anchor a 76px-tall floating navigation bar with 16px corner radius inset 16px from the top viewport edge, housing the #ff6363 mark and #ffffff wordmark on the left and the #e6e6e6 Download button on the right.
- Frame hero sections in a centered single column with at least 50% of the viewport breathing in pure #07080a around the diagonal light beam.
- Snap all mid-range card and control corners strictly to 8px or 12px—never use arbitrary 10px or 11px radii.
- Give elevated feature cards at least 32px of internal padding and showcase authentic dark-mode UI captures instead of stock photography.

## Motion

- snappy-out `cubic-bezier(0.23, 1, 0.32, 1)`: Default signature curve for hovers, command bar reveals, focus shifts, and interactive transitions.
- standard `ease`: Fallback only for subtle color or opacity fades where directional velocity is absent.
- smooth `ease-in-out`: Reserved for continuous symmetrical state toggles and looping UI workflow demos.
- fast 200 ms: Button hovers, link highlights, keycap presses, and focus rings.
- base 300 ms: Dropdown menus, tooltips, and mid-size state switches.
- slow 400 ms: Command bar mockups, modal reveals, and larger section transitions.
- Every interactive transition feels immediate and mechanical like a keystroke: rapid launch, steep ease-out landing, zero elastic bounce or overshoot.
- Never block or delay user input with entrance choreography longer than 400ms.
- Keep the floating header, typography, and core grid completely still on scroll; animate only interactive controls and authentic product UI demos.
- Keep diagonal hero light beams static or imperceptibly subtle—never pulse, strobe, or flash #ff6363.

## Voice

A sharp, craft-obsessed senior engineer showing a teammate their favorite keyboard setup—direct, generous, and grounded in real workflows without ever pitching.

- Website: Direct second person ('you', 'your') paired with pragmatic first-person plural ('we') when stating engineering principles.
- Product UI & Errors: Imperative, terse command language focused on the immediate action or fix.
- Developer Docs & Changelog: Peer-to-peer technical second person using exact API, CLI, and OS terminology.
- Newsletter & Community: Plainspoken, low-ego founder/maker tone that respects the reader's inbox.
- Keep display headlines to 3–6 words and hero subheads under two lines.
- Back every speed or productivity claim with a concrete mechanism: hotkeys, Root Search, extensions, snippets, or Quick AI.
- Write pragmatic, scannable CTAs that state exactly what happens next (e.g., 'Download for Mac', 'Install via Homebrew').
- Speak transparently about engineering tradeoffs, pricing, and technical requirements without hiding details.
- Cut every qualifier, filler clause, and sales-pressure phrase before publishing.
- Never say: synergy, digital transformation, disruptive, enterprise-grade, turnkey, best-in-class, paradigm shift, revolutionary

- Hero subhead: "A collection of powerful productivity tools all within an extendable launcher. Fast, ergonomic and reliable."
- Newsletter signup: "Get product updates and news in your inbox. No spam."
- Design philosophy: "Here at Raycast, we have three design principles: fast, simple, and delightful."
- Engineering culture: "We see code as a means to an end. What matters to us is the product, not the stack."
- Error message: "Extension failed to load. Check your API token in Preferences or press ⌘R to retry."
- Empty state: "No snippets yet. Press ⌘N to turn a phrase you type ten times a day into a shortcut."

## Not us

- Not a bright light-mode corporate SaaS site filled with pastel cards and smiling office stock photos.
- Not purple-and-cyan AI hype with sparkles, floating orbs, and vague promises about transforming the future of work.
- Not a playful, bouncy consumer app with springy overshoot animations or cute mascot banter in core navigation.
- Not a flat red-button marketing template—#ff6363 is precision light and focus, never a blunt sales banner.
- Not an enterprise buzzword deck that hides system requirements, CLI tools, or how the software actually runs.
