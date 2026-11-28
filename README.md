# inherit.

Every agent. Your identity.

Agents now write a company's emails, slides, pages and posts. None of them knows the brand: the guideline is a PDF nobody reads, so every output drifts a little further from it. inherit turns a company's identity into something agents can read, follow and be checked against, and keeps it alive when people correct it.

Paste a company URL. A few minutes later there is a brand system with a showroom, a context repository with every fact cited, a mascot, pictures of the company drawn in the brand, three touchpoints, a checker that fixes off-brand work, and an MCP server so any agent can use all of it.

Built at Big Berlin Hack, Berlin, 28 to 29 November 2026, by Julio Koelle and Julien Schömann.

## What happens to one URL

```mermaid
flowchart LR
  URL[Company URL] --> Look[Look<br/>Chrome measures colors, type,<br/>radii, motion, logo]
  URL --> Read[Read<br/>Tavily crawls the site,<br/>searches the outside view]
  Inside[Inside sources<br/>the company's own files] --> Brand
  Look --> Brand[Understand the brand<br/>Gemini 4 Neon]
  Read --> Brand
  Read --> Company[Understand the company<br/>Gemini 4 Neon, cited facts only]
  Inside --> Company
  Brand --> Taste[Taste<br/>four A/B choices,<br/>a person points]
  Taste --> Plan[Plan pictures<br/>and three characters<br/>Gemini 4 Neon]
  Plan --> Draw[Draw<br/>F13 SVGs, inherit applies the brand]
  Plan --> Mascot[Characters<br/>Gemini 3 Pro Image,<br/>a person chooses]
  Draw --> Out[Showroom · repository · MCP · Slack]
  Mascot --> Out
```

1. **Look.** A headless Chrome opens the site and measures what is really there: colors weighted by area, fonts by text length, radii, shadows, easing curves, buttons, the logo.
2. **Read.** Tavily crawls the company's own pages and searches what others write about it.
3. **Understand.** Gemini 4 Neon turns measurements, screenshots and texts into a brand (tokens, voice, rules, an audit of intentional choices versus drift) and a company context in which every fact carries its source. Facts without a source are dropped.
4. **Taste.** Four A/B pairs rendered in the brand: calm or bold, airy or dense, soft or crisp, restrained or vivid. A person only points; each choice becomes a rule. This works for companies without any design system.
5. **Draw.** Gemini plans pictures of the company (positioning maps, flows, pricing). F13 draws them as SVG and inherit applies the brand on top, so the vectors stay alive: when the brand changes, every picture follows.
6. **Characters.** Gemini 4 Neon plans three mascot ideas that differ in idea and in rendering (one from the logo or name, one from the product's object, one free character), looking at the real logo, the website and the person's taste. Gemini 3 Pro Image renders them from principles we learned from Starnotch's Tara and Staffel's mascot: one idea from the brand itself, a silhouette that reads as an avatar, a minimal face chosen per character, a rendering that suits the brand. A person picks one and can refine it with a note.

Everything a person decides can be done on the web page or in Slack. Both reach the same run.

7. **Guideline and mascot concept.** Gemini 4 Neon writes the full guideline at the depth of an agency guideline: a brand core (claim, values, register between two known brands, an honest verdict), one job per color with its light and dark variant and what it must never do, the color ratio on a screen, type levels with numbers, radii per part, motion curves with their use, the voice with address, rules, banned words and example lines, and what the brand is not. For the chosen mascot it writes a concept (where it comes from, anatomy, forms with one job each, six states, rules of use, motion, scenes), and Gemini 3 Pro Image draws each state from the same character. Both land in the repository as `brand/guideline.md` and `brand/mascot-concept.md`, and are rewritten when the brand changes.

## What keeps it alive

- **Corrections in plain words.** "Warmer", "never use pure black", "a green accent for calls to action, sparingly." Each becomes a rule and a new version; colors, pictures and touchpoints follow at once.
- **Provenance.** Every color and rule says where it comes from: the website, the company's own files, a taste choice, or a correction in a named version. Taste choices open the card they were chosen from and the rule they became.
- **Inspector.** Paste any agent's draft. inherit checks it exactly (palette, fonts) and with judgment (tone and fit), rewrites it on-brand, snaps any remaining off-palette color, removes anything that could run, and checks again. Before and after, with scores.
- **Touchpoints.** A landing hero, a social post and an email header, laid out from the tokens and the taste, written in the brand voice, checked, with one round of self-correction.
- **Mascot studio.** Every character tried is kept. Switch the mascot, refine one with a note (the same character, changed as asked), or ask for three new ideas.
- **Inside sources.** Websites are often older than the brand. Files in `data/inside/<domain>/` (design tokens, guidelines, notes, images) win over the website and are cited as `inside:<file>`. A file named `mascot*` is the company's own mascot and is used as it is. Gradients and materials (liquid glass, grain) become tokens too.

## For agents

The MCP server gives any agent the brand and a way to be checked:

| Tool | What it does |
|---|---|
| `list_brands` | Brands in the repository |
| `get_brand` | Voice, rules and tokens of one brand, to follow before creating anything |
| `check_output` | Verdict on a draft: on-brand, fix (with what to change), or needs a human |
| `fix_output` | The draft rewritten on-brand, with both verdicts |
| `correct_brand` | A correction in plain words becomes a rule and a new version |
| `build_brand` | Build a brand from a URL |

```bash
claude mcp add inherit -- node /absolute/path/to/inherit/scripts/mcp.ts
```

The context repository (`data/context/<domain>/`) is plain Markdown and JSON, readable by any agent without inherit running.

## Partner technologies

| Partner | Use in inherit |
|---|---|
| Google DeepMind | Gemini 4 Neon for brand and company analysis and for planning characters; Gemini 4 Hydrogen for taste pairs, corrections, the checker's judgment, the inspector's rewrite and the touchpoint copy; Gemini 3 Pro Image renders and refines every character |
| Tavily | `/crawl` for the company's own pages, `/search` for the outside view (press, reviews, competitors) |
| F13 | Espresso draws every picture of the company as SVG; inherit recolors the vectors in the brand |
| Aikido | Repository scan for code, dependencies and secrets; findings fixed (see Security) |

## Security

inherit fetches URLs people type, reads and writes files, renders model output and calls paid APIs, so it treats all of that as hostile:

- **Server-side requests** go only to public addresses: DNS is resolved and private, loopback and link-local ranges are refused.
- **Paths** are confined: hostnames must look like hostnames, and every joined path must stay inside its folder. Found by Aikido: the URL `http://..` has the hostname `..`, which would have pointed a run at `data/` itself. Fixed in `src/lib/paths.ts`, with tests.
- **Slack payloads** are accepted only in the shape the bot sent; request URLs are built from checked segments (Aikido: possible SSRF, fixed).
- **Model output is data.** Drafts and rewrites render in a sandboxed frame without scripts; rewrites lose scripts, event handlers and `javascript:` links; brand gradients pass only as plain CSS gradients; SVGs are shown as images.
- **Secrets** live in `.env`, never in the repository; a gitleaks pre-commit hook scans every commit.
- **Dependencies:** `npm audit` reports none. Aikido flags `nanoid` 3.3.20, used by `postcss` at build time where no user input reaches it; no patched 3.x release exists and `postcss` requires 3.x.
- inherit runs on the user's machine and has no login. Do not expose it to the internet without an access gate in front.

## Run it

Requirements: Node 25, Google Chrome (used headless), API keys in `.env` (see `.env.example`: Gemini, Tavily, F13; Slack optional).

```bash
npm install
cp -n .env.example .env   # -n never overwrites an existing .env
npm run dev -- -p 3010
```

Open http://localhost:3010 and paste a company URL. From the command line: `node --env-file=.env scripts/context.ts qontext.ai`.

### In Slack

Mention the bot with a company website and it builds the brand in the thread: progress, the four taste choices (one tap each), the three mascot options with an optional note, then the link to the showroom.

1. Create a Slack app with Socket Mode (app-level token with `connections:write`), bot scopes `app_mentions:read`, `chat:write`, `files:write`, the bot event `app_mention`, and Interactivity on.
2. Put `SLACK_APP_TOKEN` (xapp-...) and `SLACK_BOT_TOKEN` (xoxb-...) in `.env` and invite the bot to a channel.
3. With the web app running: `npm run slack`, then `@inherit qontext.ai`.

## Limits we know

- One run at a time: a run drives a real browser and paid APIs.
- Image models sometimes miss a detail of a character idea; that is why a person chooses from three, refines with a note, or brings the company's own mascot.
- Gemini 4 can render images itself, but not in our region yet; characters use Gemini 3 Pro Image.
- The outside search can catch namesakes (a costume shop called Starnotch). Only facts the model cites survive, and citations must point to a source it was given.

## Development

```bash
git config core.hooksPath .githooks   # secret scan before every commit
npm test                              # 32 tests
npm run typecheck
```

The design notes are in [docs/design.md](docs/design.md).

## License

Apache 2.0, see [LICENSE](LICENSE).
