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
| Distil Labs | Fine-tuned small model for local extraction |
| Gradium | Tara's voice |
| Aikido | Security scanning |

## Development

Secrets live in `.env` (see `.env.example`) and never in the repository. Enable the secret scan before your first commit:

```bash
git config core.hooksPath .githooks
```

## License

Apache 2.0, see [LICENSE](LICENSE).
