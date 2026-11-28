// Brand + company context -> a context repository of Markdown files, the shape agents read.
import type { Brand } from "../brand/schema.ts";
import type { CompanyContext, Fact } from "./schema.ts";
import type { Mention, Page } from "../extract/tavily.ts";

export type RepoMeta = { url: string; generatedAt: string; pages: Page[]; outside: Mention[] };

const cite = (url: string) => {
  try {
    const u = new URL(url);
    const label = `${u.hostname.replace(/^www\./, "")}${u.pathname === "/" ? "" : u.pathname}`;
    return `[${label}](${url})`;
  } catch {
    return url;
  }
};
const fact = (f: Fact | null, empty = "_Not stated in public sources._") =>
  f ? `${f.text} (${cite(f.source)}${f.confidence < 0.6 ? `, confidence ${f.confidence}` : ""})` : empty;
const facts = (list: Fact[], empty = "_None found in public sources._") => (list.length ? list.map((f) => `- ${fact(f)}`).join("\n") : empty);
const bullets = (list: string[], empty = "_None._") => (list.length ? list.map((s) => `- ${s}`).join("\n") : empty);

export function renderVisualsIndex(
  brand: Brand,
  mascot: { name: string; concept: string; personality: string; why?: string; comment?: string; chosen?: string; options?: { id: string; name: string; concept: string; file: string | null }[] } | null,
  visuals: { id: string; title: string; kind: string; request: string; basedOn: string; checkScore: number | null; error?: string; file: string }[],
): string {
  const ok = visuals.filter((v) => !v.error);
  const image = brand.assets.mascot?.images[0]?.path.replace(/^brand\//, "");
  const mascotPart = mascot
    ? `## Mascot: ${mascot.name}\n\n${mascot.concept}\n\n${mascot.why ?? ""}\n\n${mascot.personality}\n\n${image ? `![${mascot.name}](${image})\n\n` : ""}${
        mascot.options?.length
          ? `Chosen by a person from three options${mascot.comment ? `, with the note: "${mascot.comment}"` : ""}:\n\n${mascot.options.map((o) => `- ${o.id === mascot.chosen ? "**chosen** " : ""}${o.name}: ${o.concept}`).join("\n")}\n\n`
          : ""
      }`
    : "";
  return `# Visuals

_${brand.identity.name} · drawn by F13, recolored and typeset in the brand · brand v${brand.version}_

${mascotPart}## Pictures of the company

| Picture | Kind | Based on | Brand check |
|---|---|---|---|
${ok.filter((v) => v.kind !== "mascot").map((v) => `| [${v.title}](${v.file}) | ${v.kind} | ${v.basedOn} | ${v.checkScore === null ? "n/a" : `${v.checkScore}/100`} |`).join("\n")}

Every picture keeps its original next to it in \`raw/\`, so you can see what the brand changed.
${visuals.some((v) => v.error) ? `\nNot drawn: ${visuals.filter((v) => v.error).map((v) => `${v.title} (${v.error})`).join("; ")}\n` : ""}`;
}

export function renderRepository(brand: Brand, company: CompanyContext, meta: RepoMeta): Record<string, string> {
  const name = brand.identity.name;
  const t = brand.tokens;
  const header = (title: string) => `# ${title}\n\n_${name} · generated from ${meta.url} on ${meta.generatedAt.slice(0, 10)} · brand v${brand.version}_\n\n`;

  const files: Record<string, string> = {};

  files["README.md"] = `${header(`${name} context repository`)}${brand.identity.oneLine}

Read this before you create anything for ${name}: text, slides, pages, images, emails.

| Folder | What it holds |
|---|---|
| \`company/\` | What ${name} does, sells, for whom, against whom, and how it talks about itself |
| \`brand/\` | Identity tokens, voice, imagery, rules and the brand audit |
| \`skills/on-brand/\` | A skill file agents load to produce on-brand work |
| \`sources.md\` | Every source this repository was built from |
| \`open-questions.md\` | What public sources could not answer; a person should fill these in |

Every fact links to its source. Low-confidence facts are marked.
`;

  files["company/overview.md"] = `${header("Overview")}| | |
|---|---|
| What they do | ${fact(company.overview.whatTheyDo)} |
| Category | ${fact(company.overview.category)} |
| Mission | ${fact(company.overview.mission)} |
| Founded | ${fact(company.overview.founded)} |
| Headquarters | ${fact(company.overview.headquarters)} |
| Stage | ${fact(company.overview.stage)} |
`;

  files["company/products.md"] = `${header("Products")}${
    company.products.length
      ? company.products.map((p) => `## ${p.name}\n\n${p.description} (${cite(p.source)})\n\n${bullets(p.features)}`).join("\n\n")
      : "_No products described in public sources._"
  }\n`;

  files["company/pricing.md"] = `${header("Pricing")}Model: ${fact(company.pricing.model)}\n\n${
    company.pricing.plans.length
      ? `| Plan | Price | Includes | Source |\n|---|---|---|---|\n${company.pricing.plans.map((p) => `| ${p.name} | ${p.price} | ${p.includes} | ${cite(p.source)} |`).join("\n")}`
      : "_No public plans._"
  }\n`;

  files["company/customers.md"] = `${header("Customers")}## Ideal customer\n\n${fact(company.customers.idealCustomer)}\n\n## Named customers\n\n${
    company.customers.named.length ? company.customers.named.map((c) => `- **${c.name}**: ${c.detail} (${cite(c.source)})`).join("\n") : "_None named publicly._"
  }\n\n## Proof points\n\n${facts(company.customers.proofPoints)}\n`;

  files["company/positioning.md"] = `${header("Positioning")}## Differentiators\n\n${facts(company.positioning.differentiators)}\n\n## Competitors\n\n${
    company.positioning.competitors.length ? company.positioning.competitors.map((c) => `- **${c.name}**: ${c.detail} (${cite(c.source)})`).join("\n") : "_None found._"
  }\n\n## How others describe ${name}\n\n${facts(company.positioning.outsideView)}\n`;

  files["company/people.md"] = `${header("People")}${
    company.people.length ? company.people.map((p) => `- **${p.name}**, ${p.role} (${cite(p.source)})`).join("\n") : "_No people named in public sources._"
  }\n`;

  files["company/messaging.md"] = `${header("Messaging")}## Pillars\n\n${
    company.messaging.pillars.length ? company.messaging.pillars.map((p) => `### ${p.title}\n\n${p.message} (${cite(p.source)})`).join("\n\n") : "_None found._"
  }\n\n## Claims\n\n${facts(company.messaging.claims)}\n`;

  files["brand/identity.md"] = `${header("Visual identity")}## Colors

| Name | Hex | Role | Usage |
|---|---|---|---|
${t.colors.map((c) => `| ${c.name} | \`${c.hex}\` | ${c.role} | ${c.usage} |`).join("\n")}

## Typography

${t.typography.families.map((f) => `- **${f.name}** (${f.role}), fallback \`${f.fallback}\``).join("\n")}

| Style | Size | Weight | Line height | Letter spacing |
|---|---|---|---|---|
${t.typography.scale.map((s) => `| ${s.name} | ${s.sizePx}px | ${s.weight} | ${s.lineHeight} | ${s.letterSpacing} |`).join("\n")}

## Spacing and shape

- Base unit ${t.spacing.basePx}px, scale ${t.spacing.scale.join(", ")}px
- Radii: small ${t.radii.smallPx}px, medium ${t.radii.mediumPx}px, large ${t.radii.largePx}px${t.radii.pill ? ", pill shapes in use" : ""}

## Motion

${t.motion.principle}

${t.motion.easing.map((e) => `- ${e.name}: \`${e.value}\``).join("\n")}
${t.motion.durationsMs.map((d) => `- ${d.name}: ${d.ms}ms`).join("\n")}

## Logo

${brand.assets.logos.length ? `${brand.assets.logos.length} logo version(s) captured from the site, for use on ${brand.assets.logos[0].onBackground} backgrounds.` : "_No logo file captured; use the logo from the website._"}
`;

  files["brand/voice.md"] = `${header("Voice")}Traits: ${brand.voice.traits.join(", ")}

## Do

${bullets(brand.voice.do)}

## Don't

${bullets(brand.voice.dont)}

## Words they use

${bullets(company.messaging.wordsTheyUse)}

## Words they avoid

${bullets(company.messaging.wordsTheyAvoid)}

## In their own words

${brand.voice.examples.map((e) => `> ${e}`).join("\n\n")}
`;

  files["brand/imagery.md"] = `${header("Imagery")}${bullets(brand.assets.imagery)}\n`;

  files["brand/rules.md"] = `${header("Rules")}Each rule is one checkable instruction. Source shows where it came from: extracted from the site, chosen by a person, or corrected after a mistake.

| # | Area | Rule | Source | Confidence |
|---|---|---|---|---|
${brand.rules.map((r, i) => `| ${i + 1} | ${r.area} | ${r.text.replace(/\|/g, "\\|")} | ${r.source} | ${r.confidence} |`).join("\n")}
`;

  files["brand/audit.md"] = `${header("Brand audit")}What looks intentional, what looks like drift, and where the site contradicts itself.

${brand.audit.map((a) => `## ${a.kind === "intentional" ? "Intentional" : a.kind === "drift" ? "Drift" : "Conflict"}: ${a.finding}\n\n- Evidence: ${a.evidence}\n- Suggestion: ${a.suggestion}`).join("\n\n")}
`;

  files["skills/on-brand/SKILL.md"] = `---
name: ${brand.identity.slug}-on-brand
description: Use before creating anything ${name} shows to the outside world (copy, slides, pages, emails, graphics). Applies ${name}'s colors, typography, motion and voice, and checks the result against the brand rules.
---

# Working on-brand for ${name}

1. Read \`brand/identity.md\` and \`brand/voice.md\` in this repository.
2. Use only these colors: ${t.colors.map((c) => `${c.name} \`${c.hex}\` (${c.role})`).join(", ")}.
3. Use only these typefaces: ${[...new Set(t.typography.families.map((f) => f.name))].join(", ")}.
4. Write like this: ${brand.voice.traits.join(", ").toLowerCase()}. Never: ${brand.voice.dont.slice(0, 3).map((d) => d.replace(/[.\s]+$/, "")).join("; ")}.
5. Follow every rule in \`brand/rules.md\`. The most important:
${brand.rules.filter((r) => r.confidence >= 0.85).slice(0, 6).map((r) => `   - ${r.text}`).join("\n")}
6. Before you hand anything over, check colors, fonts and contrast against the rules. If tone or fit is uncertain, ask a person.
`;

  files["sources.md"] = `${header("Sources")}## Company website\n\n${meta.pages.map((p) => `- ${cite(p.url)}`).join("\n")}\n\n## Outside\n\n${
    meta.outside.length ? meta.outside.map((m) => `- ${m.title}: ${cite(m.url)}`).join("\n") : "_None._"
  }\n`;

  files["open-questions.md"] = `${header("Open questions")}Public sources do not answer these. A person at ${name} should fill them in.\n\n${bullets(company.openQuestions)}\n`;

  return files;
}
