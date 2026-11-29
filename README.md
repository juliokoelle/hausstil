# inherit.

Every agent. Your identity.

Agents now write a company's emails, slides, pages and posts. None of them knows the brand. The guideline is a PDF nobody reads, so every output drifts a little further from it. inherit turns a company's identity into something agents can read, follow and be checked against, and keeps it alive when people correct it.

Paste a company URL. A few minutes later there is a showroom with the full guideline, a context repository with every fact cited, a mascot with six states, pictures of the company drawn in the brand, three touchpoints, files agents build from, a checker that fixes off-brand work, and an MCP server so any agent can use all of it.

Open [hackathon.juliokoelle.com](https://hackathon.juliokoelle.com) to try it. 21 brands are ready to open, among them Qontext, Google DeepMind, Tavily, F13 and Aikido.

Built at Big Berlin Hack, Berlin, 28 to 29 November 2026, by Julio Koelle and Julien Schömann, for the Qontext track Brand as Software.

## The brief, point by point

| Qontext asked for | inherit |
|---|---|
| A home for the brand | One showroom per company. The guideline at agency depth, tokens, voice, rules, mascot, pictures and touchpoints, each color and rule with its source and the version it came in. Behind it a context repository in Markdown and JSON in which every fact is cited. |
| Onboarding driven by agents | One URL is enough. Agents measure the site, read it and write the brand. A person only answers four taste questions and picks one of three characters, on the build page or in Slack. On the build page they can also add the company's own files and reference sites. |
| The brand in action through MCP, APIs and skills | An MCP server with ten tools, a skill file for every brand, tokens as CSS, a Tailwind v4 theme and W3C design tokens, the logo as a cleaned SVG. |
| Checks | Exact checks for palette, fonts and contrast, a judgment of tone and fit, a rewrite, and a second check of the rewrite. |
| Corrections | A correction in plain words becomes a rule and a new version. Pictures, touchpoints and agent files follow at once. |
| A person steps in | When only the company can decide (a claim, an offer) or the judgment is unsure, the verdict is "needs a person" and the work stops there. Changes agents propose to the brand wait in the showroom until the owner applies or resolves them. |
| A concrete use case | An agent builds a page section for Qontext, described below. |

## An agent builds for Qontext

Claude Code has the inherit MCP server and is asked for a landing page section for Qontext.

1. `get_brand` tells it how to work on-brand. Colors with their jobs, type, motion, voice and rules.
2. `get_tokens` returns the Tailwind v4 theme. The agent pastes it in instead of typing colors by hand.
3. `get_assets` returns the logo and the mascot state that fits the moment.
4. `check_output` judges the draft. The answer is on-brand, fix with what to change, or needs a person. `fix_output` rewrites the draft and checks it again.
5. The brand says nothing about links. The agent proposes "links use the accent color" with `propose_correction`. The proposal waits in the showroom as a comment marked as an agent's.
6. The owner opens the showroom and clicks Apply as correction. The brand is now v1.1, and every agent works from v1.1.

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
  Brand --> Own[Own sources, optional<br/>files and reference sites<br/>a person adds]
  Company --> Own
  Own --> Taste[Taste<br/>four A/B choices,<br/>a person points]
  Taste --> Plan[Plan pictures<br/>and three characters<br/>Gemini 4 Neon]
  Plan --> Draw[Draw<br/>F13 SVGs, inherit applies the brand]
  Plan --> Mascot[Characters<br/>Gemini 3 Pro Image,<br/>a person chooses]
  Draw --> Out[Showroom · repository · MCP · Slack]
  Mascot --> Out
```

1. **Look.** A headless Chrome opens the site and measures what is really there. Colors weighted by area, fonts by text length, radii, shadows, easing curves, buttons, the logo.
2. **Read.** Tavily crawls the company's own pages and searches what others write about it.
3. **Understand.** Gemini 4 Neon turns measurements, screenshots and texts into a brand (tokens, voice, rules, an audit of intentional choices versus drift) and a company context in which every fact carries its source. Facts without a source are dropped.
4. **Own sources.** Optional. The person can add the company's own files (PDF, Word, images, text) and up to three reference pages, each marked as style or content. Gemini 4 Hydrogen reads the PDFs, Tavily extracts the content pages, and the brand and the company are understood once more, with these sources winning over the website. Style pages are captured in Chrome and shape the taste pairs, which stay in the brand's own colors and type and never copy. The files serve this build only and are deleted when it ends. Skipping costs nothing.
5. **Taste.** Four A/B pairs rendered in the brand. Calm or bold, airy or dense, soft or crisp, restrained or vivid. A person only points, and each choice becomes a rule. This works for companies without any design system.
6. **Draw.** Gemini plans pictures from the company context. A product sheet, how it works, where the company stands, who uses it, a timeline or a map. Prices are left out on purpose. F13 draws the pictures as SVG and inherit applies the brand on top, so the vectors stay alive. When the brand changes, every picture follows.
7. **Characters.** Gemini 4 Neon plans three mascot ideas that differ in idea and in rendering (one from the logo or name, one from the product's object, one free character), looking at the real logo, the website and the person's taste. Gemini 3 Pro Image renders them from principles we learned from Starnotch's Tara and Staffel's mascot. One idea from the brand itself, a silhouette that reads as an avatar, a minimal face chosen per character, a rendering that suits the brand. A person picks one and can refine it with a note.
8. **Guideline and mascot concept.** Gemini 4 Neon writes the full guideline at the depth of an agency guideline. A brand core (claim, values, register between two known brands, an honest verdict), one job per color with its light and dark variant and what it must never do, the color ratio on a screen, type levels with numbers, radii per part, motion curves with their use, the voice with address, rules, banned words and example lines, and what the brand is not. For the chosen mascot it writes a concept with six states, and Gemini 3 Pro Image draws each state from the same character. Both land in the repository as `brand/guideline.md` and `brand/mascot-concept.md` and are rewritten when the brand changes.

The build page shows the run as a thread. What the agents do, what they found, how long it will take. The taste questions and the choice of character appear right there, next to a liquid glass object that sits on the brand's own type and changes shape on a click. Every choice can also be made in Slack, and both reach the same run. Files and reference sites are added on the build page. Slack links to it and offers to go on without them.

## What keeps it alive

- **Corrections in plain words.** "Warmer", "never use pure black", "a green accent for calls to action, sparingly." Each becomes a rule and a new version. Colors, pictures, touchpoints and agent files follow at once.
- **Comments.** The owner points at any part of the showroom and says what is off. Apply as correction turns the comment into a new version.
- **Provenance.** Every color and rule says where it comes from. The website, the company's own files, a taste choice, or a correction in a named version. Taste choices open the card they were chosen from and the rule they became.
- **Inspector.** Paste any agent's draft. inherit checks it exactly (palette, fonts) and with judgment (tone and fit), rewrites it on-brand, snaps any remaining off-palette color, removes anything that could run, and checks again. Before and after, with scores.
- **Touchpoints.** A landing hero, a social post and an email header, laid out from the tokens and the taste, written in the brand voice, checked, with one round of self-correction.
- **Mascot studio.** Every character tried is kept. Switch the mascot, refine one with a note (the same character, changed as asked), or ask for three new ideas.
- **F13 studio.** Every showroom has a field where anyone types what to draw. F13 draws it from the company's facts and inherit paints it in the brand while you watch. Suggestions come from the context repository.
- **Inside sources.** Websites are often older than the brand. Files in `data/inside/<domain>/` (design tokens, guidelines, notes, images) win over the website and are cited as `inside:<file>`. A file named `mascot*` is the company's own mascot and is used as it is. Gradients and materials (liquid glass, grain) become tokens too.

## Private showrooms

A brand built on the web is private. The build asks for a first name, a last name and an email and ends with one link. Only that link opens the showroom, on any device. The server keeps a hash of its key, not the key. Private brands answer 404 to everyone else, stay out of the brand list and the seed, and stay hidden from MCP clients without the access code.

## For agents

| Tool | What it does |
|---|---|
| `list_brands` | The brands inherit knows, with version and one line each |
| `get_brand` | How to work on-brand. Colors, type, motion, voice and rules. Call it first |
| `get_tokens` | Tokens as code to paste in. CSS custom properties, W3C design tokens or a Tailwind v4 theme |
| `get_assets` | The logo, the mascot with every state and when to use it, and the pictures |
| `get_examples` | Checked on-brand copy for a landing hero, a social post and an email header, and the website audit as do and don't |
| `check_output` | Says whether a draft is on-brand, needs a fix (and which), or needs a person |
| `fix_output` | The draft rewritten on-brand and checked again |
| `propose_correction` | A change the agent's work shows is needed. It waits in the showroom for the owner |
| `correct_brand` | A correction a person asked for, applied at once as a new version |
| `build_brand` | Builds a brand from a URL. A person chooses the character on the web or in Slack |

```bash
node scripts/seed.ts   # the 21 demo brands, only into an empty data/
claude mcp add inherit -e INHERIT_URL=http://localhost:3010 -- node /absolute/path/to/hausstil/scripts/mcp.ts
```

The server reads the context repositories in `data/` next to it. Reading a brand needs neither the web app nor a network. `INHERIT_URL` is the web app its links and builds point to. With `-e INHERIT_ACCESS_CODE=<code>` the client is the admin and also sees private brands.

Every brand also has files agents build from, without inherit running.

| File | What it holds |
|---|---|
| `brand/tokens.css` | CSS custom properties |
| `brand/tailwind.css` | A Tailwind v4 `@theme` |
| `brand/tokens.json` | W3C design tokens |
| `brand/logo.svg` | The logo, cleaned with an allowlist. Where the site has no SVG logo, the skill says so instead |
| `skills/on-brand/SKILL.md` | A skill for Claude Code and other agents. The token files, logo, mascot and pictures, words, rules, what to check before handing anything over, and what to do when the brand itself seems wrong |
| `brand/guideline.md`, `brand/mascot-concept.md` | The guideline and the mascot concept |
| `company/*.md`, `sources.md` | The company, every fact with its source |

## Architecture

```mermaid
flowchart LR
  People((People)) --> Web[Web app<br/>Next.js 16: showroom,<br/>build page, inspector]
  People --> Slack[Slack bot<br/>Socket Mode]
  Slack --> Web
  Agents((Agents<br/>Claude Code, Cursor)) --> MCP[MCP server<br/>stdio, ten tools]
  Web --> Run[Build pipeline]
  Run --> Chrome[Headless Chrome]
  Run --> Tavily
  Run --> Gemini[Gemini 4 Neon,<br/>4 Hydrogen, 3 Pro Image]
  Run --> F13
  Web --> Data[(data volume<br/>context repositories,<br/>SQLite version store,<br/>owners, limits)]
  Run --> Data
  MCP --> Data
  MCP -. builds, links .-> Web
```

The live version is one Docker container on Coolify (Hetzner) behind Traefik. Every push to `main` deploys. `data/` is a volume, and a new volume starts with the 21 demo brands from `seed/`.

## Partner technologies

| Partner | Use in inherit |
|---|---|
| Google DeepMind | Gemini 4 Neon for brand and company analysis and for planning characters; Gemini 4 Hydrogen for taste pairs, corrections, the checker's judgment, the inspector's rewrite and the touchpoint copy; Gemini 3 Pro Image renders and refines every character and its six states |
| Tavily | `/crawl` for the company's own pages, `/search` for the outside view (press, reviews, competitors) |
| F13 | Espresso draws every picture of the company as SVG and draws on request in the studio of every showroom; inherit recolors the vectors in the brand |
| Aikido | Repository scan for code, dependencies and secrets; findings fixed (see Security) |

## Security

inherit fetches URLs people type, reads and writes files, renders model output, calls paid APIs and is open on the internet. It treats all of that as hostile.

- **Access.** Anyone can open the demo brands, build a brand and draw in the F13 studio. Every other write needs the access code. Builds are capped at 20 a day and 3 per client, paid calls count against a daily budget, and the studio allows 20 drawings per address and hour.
- **Private showrooms** open only with the owner's link. The server stores a hash of the key, and everyone else gets a 404.
- **Server-side requests** go only to public addresses. DNS is resolved first, private, loopback and link-local ranges are refused, and the headless Chrome is held to the same rule.
- **Paths** are confined. Hostnames must look like hostnames, and every joined path must stay inside its folder. Found by Aikido, the URL `http://..` has the hostname `..`, which would have pointed a run at `data/` itself. Fixed in `src/lib/paths.ts`, with tests.
- **Slack payloads** are accepted only in the shape the bot sent. Request URLs are built from checked segments (Aikido flagged a possible SSRF, fixed).
- **Own files** a person adds during a build are checked by their bytes (PDF, PNG, JPEG, WebP, a Word file's zip structure, strict UTF-8 text) and capped at 8 files of 8 MB. They are stored under random names that only the server can read, passed to the models as data rather than instructions, and deleted when the build ends. Word files are unpacked by a small reader with zip-bomb limits.
- **Model output is data.** Drafts and rewrites render in a sandboxed frame without scripts. Rewrites lose scripts, event handlers and `javascript:` links. Brand gradients pass only as plain CSS gradients. SVGs from F13 and the logo pass an allowlist and are shown as images.
- **Secrets** live in `.env`, never in the repository. A gitleaks pre-commit hook scans every commit.
- **Dependencies.** `npm audit` reports none. Aikido flags `nanoid` 3.3.20, used by `postcss` at build time where no user input reaches it. No patched 3.x release exists and `postcss` requires 3.x.
- **Reviews.** The private showroom, the F13 studio and the agent kit each went through two or three rounds of adversarial review, with fixes and tests after every round.

## Run it

Requirements are Node 25, Google Chrome (used headless) and API keys in `.env` for Gemini, Tavily and F13 (see `.env.example`, Slack is optional).

```bash
npm install
cp -n .env.example .env   # -n never overwrites an existing .env
node scripts/seed.ts      # the 21 demo brands, only into an empty data/
npm run dev -- -p 3010
```

Open http://localhost:3010 and paste a company URL. Locally, without `INHERIT_ACCESS_CODE`, everything is open. From the command line, `node --env-file=.env scripts/context.ts qontext.ai` builds the context repository alone.

### In Slack

Mention the bot with a company website and it builds the brand in the thread. It posts progress, the four taste choices (one tap each) and the three characters with an optional note, and ends with links to the showroom.

1. Create a Slack app with Socket Mode (app-level token with `connections:write`), bot scopes `app_mentions:read`, `chat:write`, `files:write`, the bot event `app_mention`, and Interactivity on.
2. Put `SLACK_APP_TOKEN` (xapp-...) and `SLACK_BOT_TOKEN` (xoxb-...) in `.env` and invite the bot to a channel.
3. Start the web app, run `npm run slack` and mention `@inherit qontext.ai`.

## Limits we know

- One run at a time. A run drives a real browser and paid APIs.
- Image models sometimes miss a detail of a character idea. That is why a person chooses from three, refines with a note, or brings the company's own mascot.
- Gemini 4 can render images itself, but not in our region yet. Characters use Gemini 3 Pro Image.
- The outside search can catch namesakes (a costume shop called Starnotch). Only facts the model cites survive, and citations must point to a source it was given.
- The MCP server works on the `data/` folder next to it. A proposal made through it shows in that folder's showroom, not on the live site.

## Development

```bash
git config core.hooksPath .githooks   # secret scan before every commit
npm test                              # 284 tests
npm run typecheck
```

The design notes are in [docs/design.md](docs/design.md).

## License

Apache 2.0, see [LICENSE](LICENSE).
