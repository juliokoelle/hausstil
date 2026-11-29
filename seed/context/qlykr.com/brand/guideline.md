# Qlykr: brand guideline

Version 1.2. Follow it for anything Qlykr shows to the outside world.

## Core

- Claim: "Domain in. Video out."
- Idea: Your website already holds your brand; Qlykr turns it into a launch video or ad, usually within an hour.
- Register: between engineering precision and launch-day energy. From precision it takes exact numbers, mono labels and one disciplined blue; from launch energy it takes bold two-beat headlines and full blue bands.

- **Speed**: A free preview, usually within an hour, from your domain and an email address. The hourglass beside every time promise; motion that settles in 150 to 250 ms.
- **Clarity**: Every price says what it includes, before anyone pays. Prices written with format and inclusions; numbers set in mono.
- **Fairness**: For a single video you watch the free preview before you pay. 'Watch it free, pay only to download' next to single-video offers; bundles and agency orders are paid upfront and say so.
- **Craft**: 4K, composed music and scenes built around the product. Crisp pixel details and one blue used with discipline.

- The hourglass: the video is ready while the sand runs.
- The raster of 0s and 1s: your website as data, turned into film.
- Domain in, video out: a machine with one slot and one output.
- Pixel blocks: the video is built scene by scene, block by block.

Verdict: Strong: one disciplined blue on the home page, an hourglass mark that doubles as the time promise, and a headline that says the whole offer in four words. Weak spots: the subpages switch to navy text with grey, another blue and another red; two near-identical blues carry CSS names that contradict their values; one link still shows the browser's default blue.

## Color

| Color | Job | On light | On dark | Never |
|---|---|---|---|---|
| Signal Blue `#2630e0` | Carries everything that speaks or acts: headlines, text on light grounds, buttons, links and the mark. | #2630e0 | #f8f9ff | Never next to a second hue; Never as text on Midnight #0b0f5c; Never in a gradient |
| Deep Blue `#1f28cc` | Fills large blue bands and the domain bar, and marks a pressed button. | #1f28cc |  | Never for text; Never as a second accent beside Signal Blue |
| Paper White `#f8f9ff` | The ground of light sections and every word and button on blue. | #f8f9ff | #f8f9ff | Never replaced by pure #ffffff; Never under grey text |
| Ice `#e9ebff` | Panels and tabs one step above the light ground. | #e9ebff |  | Never as a text color; Never on blue grounds |
| Midnight `#0b0f5c` | The stage behind videos and previews. |  | #0b0f5c | Never a text color; Never for buttons |
| Blush `#ffd6db` | Marks errors and failed states on the home page; the subpages use red #c3263b instead. | #ffd6db | #ffd6db | Never decorative; Never near prices or offers |

Ratio on a typical screen: Paper White 42%, Deep Blue 29%, Signal Blue 15%, Ice 9%, Midnight 5%.
- Never: Gradients of any kind
- Never: A second hue beside Signal Blue: no green, orange or purple accents
- Never: Drop shadows on text
- Never: Pill-shaped buttons
- Never: Stock photos or illustrations as decoration

## Type

- Chakra Petch (display and headings): Its cut corners match the pixel blocks and the hourglass; bold with tight tracking it gives the two-beat headlines their weight.
- Geist (body): A neutral, readable sans for all running text, so the headlines can be loud.
- ui-monospace (numbers and code): Formats, prices, domains and step numbers read like the product's interface.

| Level | Size | Line height | Weight | Use |
|---|---|---|---|---|
| Display | 92px | 0.96 | 700 | The hero's two-beat headline, Chakra Petch at -2.3px. |
| Section | 52px | 1.05 | 700 | Section headlines, Chakra Petch at -1.04px. |
| Card | 28px | 1.1 | 700 | Card and step titles, Chakra Petch at -0.84px. |
| Body | 17px | 1.5 | 400 | Running text in Geist. |
| Small | 14px | 1.45 | 400 | Notes, captions and fine print in Geist. |
| Mono label | 12px | 1.3 | 500 | Formats, prices, domains and step numbers in ui-monospace. |

- Two-beat headline: two short sentences, each ending in a period, like 'Domain in. Video out.'
- Format tag: a mono label such as '16:9' set beside the format name
- Numbered steps: mono indexes 01 to 05 before each step name
- NEW badge: mono 'NEW' in #f8f9ff on #2630e0 with 3px corners
- Never: Never set running text in Chakra Petch
- Never: Never track out body text
- Never: No italics
- Never: Nothing smaller than 11px
- Never: At most two sizes in one card

## Form

- Grid: An 8px base unit inside a 72rem frame, with text columns at most 46rem wide.
- Radii: Panels 12px, Buttons 8px, Inputs and tabs 6px, Badges and tags 3px
- Shadow: Only on the primary button and floating panels: a 1px inner white highlight and a soft blue shadow below; never on text or cards.
- Focus: A 2px #2630e0 outline with a 2px offset; #f8f9ff on blue grounds.
- Open every section with a two-beat headline, then the facts
- Give facts in threes, each with a number
- Center the hero on the domain input, the one action of the page
- Place pixel blocks only in the outer corners of a section

## Motion

- Soft `cubic-bezier(0.22, 1, 0.36, 1)`: Everything that settles: hovers, tabs and small reveals.
- Out `cubic-bezier(0.16, 1, 0.3, 1)`: Panels and dialogs that open or leave.
- Instant 150 ms: Hover and press.
- Base 200 ms: Tabs and toggles.
- Settle 250 ms: Small reveals.
- Panel 350 ms: Panels and dialogs.
- Nothing bounces or overshoots
- The digit raster stays still; only the build preview animates
- Buttons answer a press within 150 ms
- With reduced motion, only opacity changes

## Voice

A precise producer who tells you what you get, what it costs and when it is ready, and then stops talking.

- Website: 'you', direct and in the second person
- Email: 'you', with the first line saying what happened
- Agencies: 'your agency' and 'your client'
- Lead with the outcome in two beats
- Give price, format and what is included together
- One idea per sentence, at most 15 words
- Say what is free and when the reader pays
- Explain a term when it first appears
- No exclamation marks
- Never say: revolutionary, magic, seamless, cutting-edge, game-changing, AI-powered, supercharge

- Hero: "Domain in. Video out."
- Pricing: "Ad, 15 seconds, 9:16: €19, voiceover and music included."
- While building: "Your preview is building. Usually under an hour."
- Error message: "We could not read that site. Check the domain and try again."
- Email: "Your preview is ready. Watch it free, pay only to download."

## Not us

- Not a hype-driven AI tool: it never says AI-powered or magic
- Not cartoonish: characters are pixel-crisp, with no mouths and no limbs
- Not the gradient-and-glass startup look
- Not vague about money: standard videos never hide behind 'contact us'
- Not a stock-photo brand
