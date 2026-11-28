# Hausstil

Paste your company's URL and within a minute every agent has your brand.

Hausstil reads a website, understands the company and turns its brand into a living system: a guideline with an audit of what is intentional and what is drift, a mascot, and on-brand documents. Any agent can use the brand through an MCP server, a checker tells when an output is off-brand, and corrections become new rules. Tara, our assistant, turns client conversations into on-brand follow-ups, with the conversation processed locally.

Built at Big Berlin Hack, Berlin, 28 to 29 November 2026, by Julio Koelle and Julien Schömann.

## Status

Work in progress during the hackathon. The full design is in [docs/design.md](docs/design.md).

## Partner technologies

| Partner | Role |
|---|---|
| Google DeepMind (Gemini) | Brand analysis, mascot, checker, follow-up text |
| Tavily | Website extraction |
| F13 | On-brand SVG documents |
| Gradium | Tara's voice |
| Aikido | Security scanning |

## Run it

Requirements: Node 25, Google Chrome (used headless to read websites), API keys in `.env` (see `.env.example`).

```bash
npm install
cp -n .env.example .env   # -n never overwrites an existing .env
npm run dev -- -p 3010
```

Open http://localhost:3010, paste a company URL, and choose the mascot when Hausstil asks.

From the command line, the same pipeline: `node --env-file=.env scripts/context.ts qontext.ai`.

### In Slack

Mention the bot with a company website and it builds the brand in the thread: progress, the three mascot options with buttons (and an optional note), then the link to the showroom. Answers from Slack and from the web page reach the same run.

1. Create a Slack app with Socket Mode on (app-level token with `connections:write`), bot scopes `app_mentions:read`, `chat:write`, `files:write`, the bot event `app_mention`, and Interactivity on.
2. Put `SLACK_APP_TOKEN` (xapp-...) and `SLACK_BOT_TOKEN` (xoxb-...) in `.env`, invite the bot to a channel.
3. With the web app running: `npm run slack`, then `@Hausstil qontext.ai`.

## Development

Secrets live in `.env` (see `.env.example`) and never in the repository. Enable the secret scan before your first commit:

```bash
git config core.hooksPath .githooks
```

Tests: `npm test`. Types: `npm run typecheck`.

## License

Apache 2.0, see [LICENSE](LICENSE).
