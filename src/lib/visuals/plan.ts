// Gemini turns brand + company context into drawing requests for F13: three mascot options for a person
// to choose from, and the pictures a brand system keeps of its company. Never prices or plan tiers.
import { z } from "zod";
import { leadColor } from "../brand/apply-svg.ts";
import type { Brand } from "../brand/schema.ts";
import type { CompanyContext } from "../context/schema.ts";
import { generate, parseJson } from "../gemini.ts";
import type { GeminiResult } from "../gemini.ts";

export const MascotOptionSchema = z.object({
  id: z.enum(["a", "b", "c"]),
  name: z.string(),
  concept: z.string(),
  why: z.string(),
  personality: z.string(),
  request: z.string().min(20).max(600),
});
export type MascotOption = z.infer<typeof MascotOptionSchema>;

/** The kinds of pictures of a company, in story order: what it makes, how it works, where it stands, who uses it. */
export const PICTURE_KINDS = ["sheet", "flow", "matrix", "map", "timeline", "infographic"] as const;
export type PictureKind = (typeof PICTURE_KINDS)[number];

// The words every request starts with: F13 picks its layout from them. Tested 29.11.: "product sheet of" a
// launcher came back as a drawing of a car, "product sheet diagram of" as the product with its feature callouts.
export const F13_FORM: Record<PictureKind, string> = {
  sheet: "Product sheet diagram of",
  flow: "Flowchart of",
  matrix: "2x2 matrix of",
  map: "Map of",
  timeline: "Timeline of",
  infographic: "Network diagram of",
};

const PlannedPictureSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string(),
  kind: z.enum(PICTURE_KINDS),
  request: z.string().min(10).max(600),
  basedOn: z.string(),
});

export const VisualPlanSchema = z.object({ visuals: z.array(PlannedPictureSchema).min(3).max(6) });
export type VisualPlan = z.infer<typeof VisualPlanSchema>;

const F13_RULES = `A drawing model called F13 makes the pictures. It takes one request in words and returns one SVG. It has no memory between requests.
How F13 must be asked:
- Start the request with the words of its kind, exactly as given below. F13 picks its layout from them; without them it draws an object, and for software that object is nonsense.
- Put every fact the picture shows into the request, in plain words: names, steps, places, dates. Keep each label to six words or fewer.
- Invent nothing: no numbers, dates, customers or competitors that the context does not name.
- Leave colors and fonts out; the brand's design system is added to every request for you.`;

const SYSTEM = `You are the art director of a brand team. You plan the pictures a company keeps in its brand system: they show what it makes, how it works, where it stands and who uses it.
${F13_RULES}
Use only facts from the context you are given. Write in English.`;

const SPEC = `Return one JSON object, nothing else:
{
  "visuals": [ { "id": string (kebab-case), "title": string (what the picture shows, eight words or fewer), "kind": one of the kinds below, "request": string (the full F13 request with every fact it shows), "basedOn": string (which facts of the context) } ]
}
Plan one picture of every kind below that the context has the facts for, 4 to 6 in all, never two of one kind:
- "sheet": the flagship product with three or four feature callouts. "${F13_FORM.sheet} <product>: the product name in the center with <n> feature callouts around it: <feature>: <what it does>; ..."
- "flow": how the product works, as the steps a user goes through. "${F13_FORM.flow} how <product> works: <step> -> <step> -> ..." (four to seven steps; a step may branch into options)
- "matrix": where the company stands against two to four named competitors. "${F13_FORM.matrix} <market>, horizontal axis from <low> to <high>, vertical axis from <low> to <high>: <company> <its quadrant>; <competitor> <its quadrant>; ..."
- "map": the headquarters region or the markets, only if the context names them. "${F13_FORM.map} <region> marking <place> as <what it is there>; ..."
- "timeline": dated milestones, only if the context dates three events or more. "${F13_FORM.timeline} <company> milestones: <year> <event>; ..."
- "infographic": who uses it for what, with the named customers if the context names any. "${F13_FORM.infographic} who uses <product> for what, with <product> in the center: <group> -> <what they do with it>; ... Named customers: <name>, <name>."
Never a picture of prices, plans or tiers, and no price comparison.`;

// Prices and plan tiers make no picture and never reach F13 (the product owner, 29.11.). The word "pricing" alone is no
// price: Arbio sells dynamic pricing, Reonic's proposals include pricing. Funding amounts like "$20M" or "€1.5B" stay.
// A currency amount without a magnitude: "$10", "€ 12", "9.99 EUR", "$149+", "US$ 10", "₹499", "49 SEK".
const CURRENCY = String.raw`(?:US\$|R\$|[$€£¥₹])`;
const CODE = "usd|eur|gbp|chf|sek|nok|dkk|pln|inr";
const AMOUNT = String.raw`(?:(?:${CURRENCY}\s?|\b(?:${CODE})\s?)\d[\d.,]*|\b\d[\d.,]*\s?(?:${CURRENCY}|(?:${CODE}|euros?|dollars?)\b))(?![\d.,]*\s?(?:[kmb]|bn|mn|million|billion|trillion|thousand)\b)\+?`;
// An amount in thousands per period: "$5k annually", "€2k a month". "€20k in initial capital" is funding.
const KILO = String.raw`(?:${CURRENCY}\s?|\b(?:${CODE})\s?)\d[\d.,]*\s?k(?:\s*\/\s*(?:mo|month|yr|year)s?|\s+(?:a|per|each)\s+(?:month|year|seat|user)s?|\s+(?:annually|monthly|yearly))\b`;
// Per period or per seat: "$25/user/mo", "1,000 credits/month", "per seat", "monthly credit plans", "billed annually".
// Not "day/week/month navigation" or "revenue per user": a slash rate follows a number or a unit, and only "per-user" is a rate.
const PER = String.raw`(?<=\d[km]?|\b(?:credits?|users?|seats?|requests?))\s?\/\s?(?:mo|month|yr|year|seat|user)s?\b|\bper[\s-](?:month|year|seat)s?\b|\bper-user\b|\b(?:monthly|annual|yearly)\s+(?:\w+\s+)?(?:fees?|prices?|pricing|plans?|billing)\b|\bbilled\s+(?:monthly|annually|yearly)\b`;
// How a company charges: "flat-rate pricing", "usage-based pricing", "priced by usage", "pay-as-you-go", "a one-time Powerpack purchase".
const MODEL = String.raw`\b(?:flat(?:[\s-]rate)?|usage[\s-]based|per[\s-]\w+|quote[\s-]only|subscription|transparent|premium)\s+pricing\b|\bpriced\s+(?:by|per)\b|\bpay[\s-]as[\s-]you[\s-]go\b|\bpayg\b|\bfreemium\b|\bone[\s-]time\s+(?:\w+\s+)?purchase\b`;
// Fees and offers without a currency: "a 1.5% international transaction fee", "a 10% discount", "1,000 free monthly
// credits", "Two-month Free Trial Pack", "founding-member pricing". Not "99% fewer false positives" or "free and open source".
const OFFER = String.raw`\d+(?:[.,]\d+)?\s?%\s+(?:[\w-]+\s+){0,3}(?:fees?|commissions?|spreads?|surcharges?|discounts?)\b|\bfree\s+(?:\w+\s+){0,2}(?:credits?|trials?)\b|\b(?:founding[\s-]member|early[\s-]bird|introductory)\s+(?:pric(?:e|es|ing)|discounts?)\b`;
const PLAN = "(?:Free|Hobby|Starter|Basic|Personal|Plus|Pro|Premium|Team|Teams|Business|Growth|Scale|Enterprise|Max|Ultra)";
// A tier that is a plan, "Pro tier" or "depending on tier"; not "Tier 1 markets", "top-tier investors" or "a three tier architecture".
const TIER_WORD = String.raw`(?<![\w-])(?<!\b(?:[Tt]op|[Oo]ne|[Tt]wo|[Tt]hree|[Ff]our|[Ff]ive|[Ss]ix|[Mm]ulti|[Ss]ingle)\s)[Tt]iers?\b(?![\s-]*\d)`;
// Plan tiers: that tier word, "free plan", "Pro subscription", and lists of plan names led by a tier word
// ("Free for individuals; Pro adds unlimited AI", "Free/Pro/Teams").
const TIER = [
  TIER_WORD,
  String.raw`\b(?:[Ff]ree|[Pp]aid|[Pp]ric(?:e|ing)|[Ss]ubscription)\s+[Pp]lans?\b`,
  String.raw`\b${PLAN}\s+(?:[Pp]lans?|[Ss]ubscriptions?)\b`,
  String.raw`\b(Free|Hobby|Starter|Basic|Plus|Pro|Premium)\b[^;,/>\n]{0,60}?(?:[;,/]|\s(?:and|or|vs\.?|versus)\s)\s*(?:and\s+|or\s+)?(?!\1\b)${PLAN}\b`,
].join("|");
// Amounts and per-period words in any case; plan names only capitalized, so "the team plans to" is no tier.
const PRICE = new RegExp(`${AMOUNT}|${KILO}|${PER}|${MODEL}|${OFFER}`, "i");
const TIERS = new RegExp(TIER);

/** True for currency amounts, per-month, per-seat or per-year wording, pricing models, fees and offers, and plan tiers; false for funding amounts and "dynamic pricing". */
export function mentionsPrice(text: string): boolean {
  return PRICE.test(text) || TIERS.test(text);
}

// An amount with the words that carry it: "starting at $50/month", "at a flat $5 per 1,000 searches", "$0.03 to $0.10", "of $149+".
const AMOUNT_PHRASE = new RegExp(String.raw`(?:\s+(?:priced\s+)?(?:at|for|from|of|costing|starting\s+at)(?:\s+a)?(?:\s+flat)?)?\s*${AMOUNT}(?:\s*(?:to|-|–)\s*${AMOUNT})?(?:\s*\/\s*[a-z]+)*(?:\s+(?:per|a|an|each)\s+(?:[\d.,]+\s*[kmb]?\s+)?[a-z]+(?:\s+(?:requests|queries|searches|calls|tokens|credits|minutes|messages))?)?`, "gi");
// Clause breaks outside parentheses: "; ", ", " and sentence ends.
const CLAUSE = /(;\s*|,\s+|(?<=[.!?])\s+)(?![^(]*\))/;

/** The text with price amounts and plan tiers removed: amounts with their words, then every clause that still names a price. */
export function priceBlind(text: string): string {
  const parts = text.replace(/\s*\(([^()]*)\)/g, (m, inner: string) => (mentionsPrice(inner) ? "" : m)).replace(AMOUNT_PHRASE, "").split(CLAUSE);
  let out = "";
  for (let i = 0; i < parts.length; i += 2) {
    if (parts[i].trim() && !mentionsPrice(parts[i])) out += (out ? parts[i - 1] : "") + parts[i];
  }
  // Clauses can line up into a tier list again ("Free for one, Teams for all"): whatever still matches goes.
  for (let m = out.match(PRICE) ?? out.match(TIERS); m; m = out.match(PRICE) ?? out.match(TIERS)) out = out.slice(0, m.index) + out.slice(m.index! + m[0].length);
  // What a removed piece leaves behind: empty brackets, a comma before the full stop, doubled spaces.
  return out.replace(/\(\s*\)/g, "").replace(/\s+([,.;:!?)])/g, "$1").replace(/[,;:]+(?=[.!?)]|$)/g, "").replace(/\s{2,}/g, " ").replace(/^[\s,;:]+|\s+$/g, "");
}

/** What the planner reads: the brand and the company blind to prices. Plans and open questions stay out, every other text is price-blind. */
export function planningContext(brand: Brand, company: CompanyContext) {
  const { pricing: _pricing, openQuestions: _open, ...rest } = company;
  return { name: brand.identity.name, oneLine: brand.identity.oneLine, voice: brand.voice.traits, imagery: brand.assets.imagery, taste: brand.taste, chosenRules: brand.rules.filter((r) => r.source !== "extracted").map((r) => r.text), company: blind(rest) };
}

/** Every text price-blind, sources as they are; a list item with nothing left is dropped. */
function blind<T>(value: T): T {
  if (typeof value === "string") return priceBlind(value) as T;
  if (Array.isArray(value)) return value.map(blind).filter((v) => v !== "" && !(v && typeof v === "object" && "text" in v && v.text === "")) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, k === "source" ? v : blind(v)])) as T;
  return value;
}

// A title about prices, plans or tiers, but not a product that sets prices ("How dynamic pricing works"), "expansion
// plans", "floor plans", "plans for 2027", "Tier 1 markets" or "a three-tier architecture".
const ABOUT_PRICES = new RegExp(String.raw`(?<!\b(?:dynamic|ai|smart|automated|revenue|agentic)[\s-]+)\bpric(?:e|es|ed|ing)\b(?!\s+(?:engines?|logic|management|optimi[sz]ation|transparency|rationale|decisions?|tools?|software))|(?<!\b(?:expansion|growth|business|future|floor)\s+)\bplans\b(?!\s+(?:to|for\s+(?:19|20)\d\d)\b)|${TIER_WORD}`, "i");
// Prices compared or asked for, which F13 would answer with prices it invents: "horizontal axis from low price to high
// price", "Setup & Pricing on the vertical axis", "rivals from cheap to expensive", "What does Raycast cost?", "how much
// Aikido costs per developer", "PayPal's transaction fees".
const COMPARES_PRICES = new RegExp([
  String.raw`\bfrom\s+(?:low|high|lower|higher|cheap|expensive)[\w\s&-]{0,20}?\b(?:pric(?:e|es|ed|ing)|costs?|fees?)\b`,
  String.raw`\b(?:pric(?:e|es|ing)|costs?|fees?)\s+(?:on|as|along)\s+the\s+(?:horizontal|vertical|x|y)[\s-]?axis\b`,
  String.raw`\b(?:cheap(?:er|est)?\s+to\s+(?:more\s+|most\s+)?expensive|(?:more\s+|most\s+)?expensive\s+to\s+cheap(?:er|est)?)\b`,
  String.raw`\bhow\s+much\b[^.?!;\n]{0,40}?\b(?:costs?|costing|pay|pays|paid|charges?|charged|fees?|prices?|priced)\b`,
  String.raw`\bwhat\s+(?:does|do|did|would|will)\b[^.?!;\n]{0,40}?\bcosts?\b`,
  String.raw`\bcosts?\s+(?:per|a|an)\b`,
  String.raw`\b(?:transaction|conversion|processing|monthly|annual)\s+fees?\b`,
].join("|"), "i");

/** A picture about prices: its title names them, its title or request compares or asks for them, or any of its words mention a price. */
export function isPricingPicture(v: { title: string; basedOn: string; request: string }): boolean {
  return ABOUT_PRICES.test(v.title) || COMPARES_PRICES.test(`${v.title}\n${v.request}`) || mentionsPrice(`${v.title}\n${v.basedOn}\n${v.request}`);
}

const ROLE_WORDS: Record<Brand["tokens"]["colors"][number]["role"], string> = {
  primary: "primary", secondary: "secondary", accent: "accent", background: "background", surface: "cards", text: "text",
  muted: "secondary text", border: "lines", success: "success", warning: "warning", danger: "danger",
};
const FONT_WORDS = { display: "display", heading: "headings", body: "body text", mono: "numbers and code" } as const;

/**
 * The brand's design system in words: palette with roles, fonts, corners, tone. F13 marks the key element in the color
 * of a sentence of its own, "<Role> color <hex> for emphasis." Tested 29.11.: inside the palette list it was often missed.
 * The color is the painter's lead color, so what F13 is asked for is what the painter keeps.
 */
export function designSystemInWords(brand: Brand): string {
  const t = brand.tokens;
  const hex = leadColor(brand);
  const lead = t.colors.find((c) => c.hex.toLowerCase() === hex);
  const colors = t.colors.filter((c) => c !== lead).map((c) => `${ROLE_WORDS[c.role]} ${c.hex.toLowerCase()}`);
  const fonts = new Map<string, string[]>();
  for (const f of t.typography.families) fonts.set(f.name, [...new Set([...(fonts.get(f.name) ?? []), FONT_WORDS[f.role]])]);
  const feel = brand.taste.map((x) => x.label.toLowerCase());
  const role = lead ? ROLE_WORDS[lead.role] : "";
  return [
    lead ? `${role.charAt(0).toUpperCase()}${role.slice(1)} color ${lead.hex.toLowerCase()} for emphasis.` : "",
    `Design system of ${brand.identity.name}: ${colors.join(", ")}.`,
    `Fonts: ${[...fonts].map(([name, roles]) => `${name} for ${roles.join(" and ")}`).join(", ")}.`,
    `Corner radius ${t.radii.mediumPx}px${t.radii.pill ? ", pill-shaped tags" : ""}.`,
    `Tone: ${brand.voice.traits.slice(0, 3).join(", ")}${feel.length ? `; ${feel.join(", ")}` : ""}.`,
  ].filter(Boolean).join(" ");
}

/** One F13 request: the words of its kind (added when the planner left them out), its facts, then the design system. */
export function f13Request(kind: PictureKind, request: string, brand: Brand): string {
  const body = request.trim();
  const led = body.slice(0, 60).toLowerCase().includes(F13_FORM[kind].toLowerCase()) ? body : `${F13_FORM[kind]} ${body}`;
  return `${led}\n\n${designSystemInWords(brand)}`;
}

/** The plan as it is drawn: no pricing, one picture per kind and id, in story order, every request ready for F13. */
export function finishPlan(plan: VisualPlan, brand: Brand): VisualPlan {
  const kept: VisualPlan["visuals"] = [];
  for (const v of plan.visuals) {
    const request = f13Request(v.kind, v.request, brand);
    // The last gate: the design system is added after the price checks, and what F13 gets as a whole names no price either.
    if (isPricingPicture(v) || mentionsPrice(request) || kept.some((k) => k.kind === v.kind || k.id === v.id)) continue;
    kept.push({ ...v, request });
  }
  return { visuals: kept.sort((a, b) => PICTURE_KINDS.indexOf(a.kind) - PICTURE_KINDS.indexOf(b.kind)) };
}

/** When pricing or a repeated kind leaves fewer than 4 pictures: what the planner is told was dropped and which kinds are open. */
export function refillNote(planned: VisualPlan, kept: VisualPlan): string | null {
  if (kept.visuals.length >= 4) return null;
  // Dropped and no repeat of a kept one: its words or its whole request named a price.
  const repeat = (v: VisualPlan["visuals"][number]) => !isPricingPicture(v) && kept.visuals.some((k) => k.kind === v.kind || k.id === v.id);
  const dropped = planned.visuals.filter((v) => !kept.visuals.some((k) => k.id === v.id)).map((v) => `"${v.title}" (${repeat(v) ? "a repeat" : "about prices"})`);
  const open = PICTURE_KINDS.filter((k) => !kept.visuals.some((v) => v.kind === k)).map((k) => `"${k}"`);
  return `Only ${kept.visuals.length} of your pictures can be drawn.${dropped.length ? ` Dropped: ${dropped.join(", ")}.` : ""} Plan more of these kinds, one each and only where the context has the facts: ${open.join(", ")}. Never prices, plans or tiers. Return the JSON with the new pictures only.`;
}

const MorePicturesSchema = z.object({ visuals: z.array(PlannedPictureSchema).min(1).max(6) });

export async function planVisuals(brand: Brand, company: CompanyContext, model = "gemini-4-neon"): Promise<{ plan: VisualPlan; call: GeminiResult }> {
  const context = planningContext(brand, company);
  const parts = [{ text: `## Context\n${JSON.stringify(context)}\n\n${SPEC}` }];
  let call = await generate({ model, system: SYSTEM, parts, json: true, temperature: 0.7 });
  let parsed = VisualPlanSchema.safeParse(safeJson(call.text));
  if (!parsed.success) {
    const error = parsed.error.issues.slice(0, 10).map((i) => `${i.path.join(".")}: ${i.message}`).join("\n");
    call = await generate({ model, system: SYSTEM, json: true, temperature: 0.4, parts: [...parts, { text: `Fix these validation errors and return the JSON only:\n${error}\n\nPrevious answer:\n${call.text}` }] });
    parsed = VisualPlanSchema.safeParse(safeJson(call.text));
    if (!parsed.success) throw new Error(`Visual plan invalid: ${parsed.error.issues[0]?.message}`);
  }
  const plan = finishPlan(parsed.data, brand);
  const note = refillNote(parsed.data, plan);
  if (!note) return { plan, call };
  // Asked once more for the open kinds; the plan as it is stands if the answer is no use.
  const more = await generate({ model, system: SYSTEM, json: true, temperature: 0.7, parts: [...parts, { text: `Your plan:\n${call.text}\n\n${note}` }] });
  const extra = MorePicturesSchema.safeParse(safeJson(more.text));
  return extra.success ? { plan: finishPlan({ visuals: [...parsed.data.visuals, ...extra.data.visuals] }, brand), call: more } : { plan, call };
}

function safeJson(text: string): unknown {
  try {
    return parseJson(text);
  } catch {
    return null;
  }
}

/** The company's own mascot, from its files: named and described in the brand voice, never redrawn. */
export async function describeOwnMascot(brand: Brand, image: { name: string; mimeType: string; data: string }, model = "gemini-4-hydrogen"): Promise<MascotOption> {
  const fromFile = image.name.replace(/\.[a-z]+$/i, "").replace(/^.*\//, "").replace(/^mascot[-_ ]*/i, "").replace(/[-_]+/g, " ").trim();
  const call = await generate({
    model,
    json: true,
    temperature: 0.4,
    system: "You describe a company's existing mascot for its brand guideline. Describe only what you see. English.",
    parts: [
      { text: `Company: ${brand.identity.name}. ${brand.identity.oneLine}\nVoice: ${brand.voice.traits.join(", ")}.${fromFile ? ` The mascot is called ${fromFile}.` : ""}\nReturn JSON only: { "name": string, "concept": one sentence on what it is and looks like, "why": one sentence on why it fits the company, "personality": one sentence in the brand voice }` },
      { inlineData: { mimeType: image.mimeType, data: image.data } },
    ],
  });
  const d = z.object({ name: z.string(), concept: z.string(), why: z.string(), personality: z.string() }).parse(safeJson(call.text));
  const name = fromFile ? fromFile.replace(/\b\w/g, (c) => c.toUpperCase()) : d.name;
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  return { id: "a", name, concept: cap(d.concept), why: cap(d.why), personality: cap(d.personality), request: `The company's own mascot ${name}, used as it is.` };
}
