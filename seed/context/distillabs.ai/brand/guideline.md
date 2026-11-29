# distil labs: brand guideline

Version 1.2. Follow it for anything distil labs shows to the outside world.

## Core

- Claim: "Build the model your competitors cannot rent"
- Idea: distil labs turns raw production traces into compact, private specialist models that teams own outright and run at a fraction of frontier LLM cost.
- Register: between precision engineering blueprint and analog darkroom print. It pairs the cold structural rigor of 1px schematics, hairlines, and benchmark numbers with the tactile warmth of heavily film-grained atmospheric gradients.

- **Ownership**: Customers keep the trained weights, deploy on any runtime, and never depend on a rented frontier API. Headlines lead with control and defensibility; visuals center a closed 'Your model' loop with no third-party cloud symbols.
- **Precision**: Strip away general-purpose bloat until a narrow model hits or beats frontier accuracy on bounded tasks. 1px #282b32 grid hairlines, 1px #ffffff technical schematics, and exact parameter, cost, and latency ratios.
- **Speed**: Post-training is automated from trace to endpoint—one day for a first model, roughly 80 minutes for a retrain. Brisk 150ms–200ms UI transitions, short declarative sentences, and scannable benchmark tables over long narratives.
- **Candor**: State hardware, evaluation assumptions, and task boundaries plainly without AI hype. Lowercase unpretentious wordmark, monochrome partner grids, and CLI/YAML artifacts instead of decorative 3D renders.

- A fractional distillation column stripping away general-purpose noise until only high-accuracy task signal remains.
- A closed orbital flywheel where every cycle of data, training, deployment, and evaluation sharpens the next model weight.
- A darkroom exposure where raw heat (#eb6748) and cold optical precision (#99c7ff) fuse into a durable print.
- A blueprint schematic drafted in 1px white ink on an obsidian workbench.

Verdict: The core visual contrast—obsidian surfaces, hairline grids, PP Neue Machina display cuts, and grained coral-to-ice flywheel artwork—is distinctive and immediately credible to ML engineers. Execution is currently undermined by CSS drift: nine competing body font sizes between 12px and 21px, un-tokenized secondary grays (#d4d4d4 leaking beside #a3a3a3), and mismatched card radii (12px vs 14px) and easing curves. Locking these down to the canonical token system turns a sharp site into a repeatable design language.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Obsidian Canvas `#10131b` | Primary page canvas background and high-contrast label ink inside Ice Blue (#99c7ff) filled buttons. | #10131b |  | Never use as foreground body text on #1c1f26 or #142038.; Never replace with pure #000000 black. |
| Slate Surface `#1c1f26` | Elevated dark container fill for cards, code blocks, and structural panels. |  | #1c1f26 | Never use as the base page background.; Never separate from #10131b with drop shadows instead of a 1px #282b32 border. |
| Deep Navy `#142038` | Cool dark anchor for grained atmospheric gradient visuals and secondary blue feature bands. |  | #142038 | Never substitute for #1c1f26 on standard UI cards.; Never pair with #a3a3a3 for small text below 16px. |
| Ice Blue `#99c7ff` | Primary interactive signal for filled CTA pills, outlined CTA borders, focus indicators, and the navigation wordmark. |  | #99c7ff | Never place #ffffff text on a #99c7ff fill.; Never apply to long body paragraphs or decorative icons. |
| Ember Coral `#eb6748` | Warm energy highlight strictly reserved for film-grained hero/CTA gradient fields and focal diagram accents. |  | #eb6748 | Never use for body text, navigation links, or standard CTA buttons.; Never use as a flat solid card background. |
| Pure Ink `#ffffff` | Primary foreground color for headlines, body copy, navigation links, outlined CTA labels, footer wordmark, and 1px schematics. |  | #ffffff | Never use as a full-page or card background surface in product or marketing UI.; Never dilute with ad-hoc opacity hacks instead of using #a3a3a3. |
| Muted Ash `#a3a3a3` | Subdued metadata, captions, secondary labels, and flat monochrome partner logos. |  | #a3a3a3 | Never use for primary headlines or CTA button labels.; Never split into un-tokenized intermediate grays like #d4d4d4. |
| Grid Hairline `#282b32` | 1px structural rules for navigation dividers, card outlines, and partner logo matrix cells. |  | #282b32 | Never render thicker than 1px for structural framing.; Never use as a text color. |

Ratio on a typical screen: Obsidian Canvas (#10131b) 52%, Slate Surface (#1c1f26) & Grid Hairline (#282b32) 18%, Pure Ink (#ffffff) & Muted Ash (#a3a3a3) 14%, Deep Navy (#142038) & Ember Coral (#eb6748) artwork 10%, Ice Blue (#99c7ff) 6%.
- Gradient Atmospheric Distillation Field: Pre-rendered, heavily film-grained canvas blending #142038 (top-left anchor) through #99c7ff (lower sweep) to #eb6748 (upper-right glow); restricted to hero visual containers and high-impact CTA panels beneath 1px #ffffff schematics.
- Never: Light-mode white (#ffffff) or off-white card surfaces on marketing pages.
- Never: Glassmorphism, backdrop blur, or translucent neon glow borders.
- Never: Generic AI purple/violet gradients or multi-color rainbow badges.
- Never: Full-color partner logos inside the monochrome logo grid.
- Never: Un-tokenized utility greens or stray gray steps outside #a3a3a3 and #282b32.
- Never: Using #eb6748 for error banners, body copy, or interactive button fills.

## Type

- PP Neue Machina (heading): Ink-trap geometry and crisp mechanical terminals give H1–H3 headlines an engineered hardware feel without heavy bold weights.
- TT Commons Classic (body): Neutral geometric proportions keep 16px–21px technical copy, navigation items, and pill CTAs legible and uncluttered.
- ui-monospace (mono): Anchors CLI commands, YAML configs, model IDs, and benchmark figures in native developer tooling clarity.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| H1 Display | 61.92px | 1.04 | 400 | Hero headlines only, set in PP Neue Machina with -0.6192px letter-spacing. |
| H2 Section | 44px | 1.12 | 400 | Major page section titles in PP Neue Machina. |
| H3 Subhead | 36px | 1.08 | 400 | Feature column headings and architectural callouts in PP Neue Machina. |
| Lead Body | 21px | 1.4 | 400 | Hero subheads and introductory section summaries in TT Commons Classic. |
| UI / Body | 16px | 1.5 | 400 | Default paragraph copy, navigation links, and pill CTA labels (weight 500 on buttons) in TT Commons Classic. |
| Small | 14px | 1.43 | 400 | Diagram node labels, card metadata, and compact CLI snippets. |
| Caption | 12px | 1.33 | 400 | Chart axes, evaluation caveats, legal footers, and diagram sub-annotations. |

- Always set 'distil labs' in strict lowercase in body copy and headlines, even at the beginning of a sentence.
- Pair H1–H3 headings in #ffffff with Lead Body copy in #ffffff or #a3a3a3—never color individual headline words in #eb6748.
- Set inline model names, parameter counts, and CLI flags in ui-monospace at 0.92em inside TT Commons Classic paragraphs.
- Use weight 500 in TT Commons Classic exclusively for pill CTA buttons so interactive labels stay crisp at 16px.
- Never: Never use bold (600–700) weights on PP Neue Machina headings; scale size, not weight.
- Never: Never introduce 1px incremental sizes (15px, 17px, 18px, 19px, 20px) between the canonical steps.
- Never: Never set body paragraphs wider than 62 characters or above 21px.
- Never: Never apply uppercase tracking to PP Neue Machina display headlines.

## Form

- Grid: 4px base unit scaling through 4, 8, 12, 16, 22, 32, 48, and 72px inside a 1290px max-width container with max(16px, 4vw) horizontal padding and 22px column gaps.
- Radii: Action pills (primary & secondary CTAs) 999px, Hero artwork, media & feature cards 14px, Compact micro-badges & cell corner icons 4px, Logo matrix cells & full-bleed structural sections 0px
- Shadow: Never use drop shadows to establish dark-mode elevation; separate #10131b and #1c1f26 planes strictly with 1px #282b32 hairlines.
- Focus: 2px solid #99c7ff outline with 2px offset on #10131b or #1c1f26 surfaces so keyboard focus stays high-contrast on both filled and outlined controls.
- Fix the top navigation bar at 72px height with a 1px #282b32 bottom border, left-aligned #99c7ff slab wordmark, centered links, and right-aligned pill CTAs.
- Give feature and content cards at least 32px internal padding, concise copy under 25 words, and zero bullet-point lists inside summary cards.
- Render customer and partner logos strictly in flat monochrome #a3a3a3 centered inside uniform 1px #282b32 grid cells with 4px-radius corner micro-badges where interactive.
- Align all rectangular card containers to 14px radius and remove competing 12px Tailwind defaults.

## Motion

- default `cubic-bezier(0.4, 0, 0.2, 1)`: Primary curve for all button hovers, border highlights, link fades, and focus transitions.
- emphasized `cubic-bezier(0.6, 0.1, 0.2, 1)`: Larger structural reveals, panel expansions, and flywheel step highlights.
- exit `ease-out`: Closing popovers, dismissing modals, and collapsing drawers.
- fast 150 ms: Link color shifts, micro-badge hovers, and focus ring appearances.
- base 200 ms: CTA pill state transitions, arrow nudges, and card border highlights.
- moderate 350 ms: Accordion reveals, tab content switches, and diagram state changes.
- slow 450 ms: Maximum duration for section entrance animations and modal transitions.
- Keep all interactive hover and focus changes between 150ms and 200ms on cubic-bezier(0.4, 0, 0.2, 1); strip ad-hoc ease durations over 450ms.
- Reserve slow, continuous linear or calm orbital motion strictly for flywheel schematic diagrams illustrating the training loop.
- Never bounce, overshoot, parallax-scroll text columns, or animate layout-shifting font weights.
- Respect prefers-reduced-motion by freezing orbital schematics in their resting five-node geometry and collapsing transitions to instant state swaps.

## Voice

A staff ML systems engineer who respects your time, shows the eval numbers first, and hates rented-API lock-in.

- Website & landing pages: Direct second-person ('you', 'your model', 'your harness') with imperative engineering verbs.
- Docs & CLI: Second-person task instructions paired with copy-pasteable commands, exact file paths, and explicit defaults.
- Benchmarks & blog: First-person plural ('we') for methodology and caveats, third-person empirical framing for results.
- Transactional & product UI: Terse status statements naming the exact model, job stage, duration, and next action.
- Always write 'distil labs' in lowercase, including at the start of sentences and headings.
- Back capability claims with concrete numbers—accuracy percentages, parameter counts, cost ratios, or training times.
- Lead headlines with decisive verbs ('Build', 'Ship', 'Replace', 'Own', 'Retrain') anchored on replacing frontier LLMs with faster, cheaper specialists.
- Name the real pipeline components plainly—traces, synthetic data, evals, quantization, vLLM, Ollama—instead of abstract platform buzzwords.
- State hardware, token budgets, and benchmark boundaries openly whenever citing performance gains.
- Never say: Distil Labs, DistilLabs, AGI, revolutionary, magical, game-changing, next-gen, disruptive, synergy, all-in-one AI

- Hero subhead: "distil labs generates the data, evals and environments for you, so you can ship specialist models 10x faster."
- Customer benchmark proof: "Knowunity's model scored 93%, against 81% for the API it replaced, at 68% lower cost."
- Empty state in dashboard: "No traces ingested yet. Connect an OpenAI-compatible proxy or upload 50 examples to start your first distillation run."
- Training completion notice: "Retrain finished in 78 minutes. Eval accuracy reached 94.2% on 1,200 held-out traces—ready to deploy to vLLM or hosted endpoint."
- Error message: "Dataset validation failed on line 412: missing tool_call schema. Fix the JSONL record and re-run distil eval."

## Not us

- Not a glowing purple-neon AI startup chasing AGI hype or generic futuristic 3D spheres.
- Not a light-mode SaaS template with soft drop shadows, pastel cards, and stock office photography.
- Not a black-box managed API pitching vague 'magic' while hiding eval sets, hardware specs, or weights.
- Not enterprise consultant prose padded with filler nouns, bullet-stuffed cards, or unsubstantiated superlatives.
- Not capitalized—never 'Distil Labs' or 'DistilLabs' in copy, UI, or documentation.
