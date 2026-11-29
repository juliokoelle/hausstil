// The live drawing studio in the showroom: a visitor's words become one F13 request, with the company's facts
// and the brand's design system in words. No model plans it, so the same words always ask the same thing.
import type { Brand } from "./brand/schema.ts";
import { applyBrandToSvg, brandHueColor, leadColor } from "./brand/apply-svg.ts";
import { contrastRatio, parseColor, relativeLuminance } from "./check/color.ts";
import type { CompanyContext } from "./context/schema.ts";
import { designSystemInWords, isPricingPicture, mentionsPrice, priceBlind } from "./visuals/plan.ts";
import { drewAnObject } from "./visuals/render.ts";

export const MAX_WORDS = 300;
export const DRAWINGS_PER_ADDRESS = 20;
export const DRAWINGS_PER_HOUR = 300;
/** The last drawings of the hour are kept for holders of the access code: visitors cannot lock out the presenter. */
export const KEPT_FOR_HOLDERS = 20;
/** Visitors' drawings in flight, from all addresses together and from one. F13 draws two at a time for everyone. */
export const VISITOR_DRAWINGS_AT_ONCE = 4;
export const DRAWINGS_AT_ONCE_PER_ADDRESS = 2;
const HOUR_MS = 3_600_000;

export type DrawSuggestion = { label: string; request: string };

/** "Raycast Launcher (Core Productivity Suite)" -> "Raycast Launcher". */
const short = (name: string) => name.replace(/\s*\([^)]*\)/g, "").replace(/\s+/g, " ").trim();
const sentence = (text: string) => text.trim().replace(/[.\s]+$/, "");
const clip = (text: string, n: number) => (text.length > n ? `${text.slice(0, n - 1).trimEnd()}…` : text);

/** The visitor's words on one line, trimmed, at most 300 characters. Null when there is nothing to draw. */
export function cleanWords(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const words = input.replace(/[\s\u0000-\u001f\u007f]+/g, " ").trim().slice(0, MAX_WORDS).trim();
  return words || null;
}

/** The words ask for a picture of prices, plans or tiers: the rule the planned pictures follow, so the studio never draws one either. */
export const asksForPrices = (words: string) => isPricingPicture({ title: words, basedOn: "", request: words });

// Words that name a kind of picture, the suggestions' own phrasing or nothing in particular; they never pick a product
// or a competitor ("design system" is no Versus Systems). Folded like the words they are compared with.
const GENERIC = new Set(terms(`with from your that this into about core suite tool platform product feature work card sheet chart diagram launch
  poster picture design system screen laptop simple labelled callout showing focused headline benefit infographic map branches pillars messaging
  illustrate explain compare announcing versus`));

/** Lowercase words, plurals folded, so "extension" finds "Extensions Store". */
function terms(text: string): string[] {
  return (text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}+#]*/gu) ?? []).map((w) => (w.length > 3 ? w.replace(/s$/, "") : w));
}

/** The words contain this phrase as whole words, e.g. "Raycast AI" in "How Raycast AI works". */
function says(words: string, phrase: string): boolean {
  const p = terms(short(phrase)).join(" ");
  return p.length > 0 && ` ${terms(words).join(" ")} `.includes(` ${p} `);
}

/** The words say this name, unless it is made of generic words only: raycast's feature "System" is in every "design system". */
function saysName(words: string, name: string): boolean {
  return terms(short(name)).some((t) => !GENERIC.has(t)) && says(words, name);
}

/** The words name this product or competitor: its whole name, or a word of its name that no other name of the company has. */
function names(words: string, name: string, taken: Set<string>): boolean {
  if (saysName(words, name)) return true;
  const said = new Set(terms(words));
  return terms(short(name)).some((t) => t.length >= 4 && !taken.has(t) && !GENERIC.has(t) && said.has(t));
}

const TOPIC = {
  place: /\b(where|maps?|(?<!-)based|offices?|headquarters?|hq|city|country|located|location)\b/i,
  story: /\b(founded|founding|history|timeline|story|milestones?|journey|funding|raised)\b/i,
  rivals: /\b(vs|versus|against|compared?|comparison|competitors?|alternatives?|rivals?|landscape|positioning)\b/i,
  people: /\b(founders?|people|leadership|ceo|cto|org ?chart)\b/i,
  customers: /\b(customers?|clients?|users?|audience|is for|testimonials?|case stud(?:y|ies)|proof)\b/i,
  pillars: /\b(pillars?|messag(?:e|es|ing)|values?|mission|principles?|stands? for|manifesto|promise)\b/i,
  apart: /\b(different|differentiators?|unique|apart|advantages?|why)\b/i,
};

const FACTS_BUDGET = 1800;

/** The company facts these words need, one per line, starting with what the company is. No price is among them. */
export function relevantFacts(words: string, brand: Brand, company: CompanyContext): string[] {
  const name = brand.identity.name;
  const topicWords = words.replace(/\bmind ?maps?\b/gi, " "); // a mind map is not a map of a place
  const on = (topic: keyof typeof TOPIC) => TOPIC[topic].test(topicWords);
  // Prices never reach F13 (the product owner, 29.11.): every company text goes in price-blind.
  const blind = (text: string) => sentence(priceBlind(text));
  // A name stays a fact when its text named only prices, a text without its name stays too; a heading with nothing left goes.
  const named = (label: string, text: string) => {
    const fact = [label, blind(text)].filter(Boolean).join(": ");
    return fact && `${fact}.`;
  };
  const about = (heading: string, text: string) => (blind(text) ? `${heading}: ${blind(text)}.` : "");
  const facts = [named(name, brand.identity.oneLine)];
  const product = (p: CompanyContext["products"][number]) => {
    const features = p.features.map(blind).filter(Boolean).slice(0, 6);
    return `${named(short(p.name), p.description)}${features.length ? ` Features: ${features.join("; ")}.` : ""}`;
  };

  // A single word picks a name only when no other name of the company has it: "search" is Tavily's own Search API,
  // not Brave Search API, and "speech" its Text-to-Speech, not Bland Speech.
  const wordsOf = (all: string[]) => new Set([...terms(name), ...all.flatMap((n) => terms(short(n)))]);
  const rivalNames = company.positioning.competitors.map((c) => c.name);
  const otherNames = (p: CompanyContext["products"][number]) => wordsOf([...company.products.filter((q) => q !== p).flatMap((q) => [q.name, ...q.features]), ...rivalNames]);
  const products = company.products.filter((p) => names(words, p.name, otherNames(p)) || p.features.some((f) => saysName(words, f)));
  facts.push(...products.slice(0, 3).map(product));

  const ownNames = wordsOf(company.products.flatMap((p) => [p.name, ...p.features]));
  const rivals = company.positioning.competitors.filter((c) => names(words, c.name, ownNames));
  if (rivals.length || on("rivals")) facts.push(...(rivals.length ? rivals : company.positioning.competitors).slice(0, 3).map((c) => named(short(c.name), c.detail)));
  const apart = company.positioning.differentiators.map((d) => blind(d.text)).filter(Boolean).slice(0, 3);
  if ((rivals.length || on("rivals") || on("apart")) && apart.length) facts.push(`What sets ${name} apart: ${apart.join("; ")}.`);

  const o = company.overview;
  if (on("place") && o.headquarters) facts.push(about("Headquarters", o.headquarters.text));
  if (on("story")) facts.push(...[o.founded, o.stage].flatMap((f) => (f && blind(f.text) ? [`${blind(f.text)}.`] : [])));
  if (on("people") && company.people.length) facts.push(`People: ${company.people.slice(0, 6).map((p) => `${p.name}, ${p.role}`).join("; ")}.`);
  if (on("customers")) {
    const c = company.customers;
    facts.push(about("Who it is for", c.idealCustomer.text));
    if (c.named.length) facts.push(`Named customers: ${c.named.slice(0, 6).map((n) => n.name).join(", ")}.`);
    const proof = c.proofPoints.map((p) => blind(p.text)).filter(Boolean).slice(0, 2);
    if (proof.length) facts.push(`Proof: ${proof.join("; ")}.`);
  }
  if (on("pillars")) {
    if (o.mission) facts.push(about("Mission", o.mission.text));
    facts.push(...company.messaging.pillars.slice(0, 5).map((p) => named(blind(p.title), p.message)));
  }
  // Words that name nothing in particular still get the main product, so the picture stays grounded.
  if (!facts.slice(1).some(Boolean)) facts.push(company.products[0] ? product(company.products[0]) : about(`What ${name} does`, o.whatTheyDo.text));

  const kept: string[] = [];
  let used = 0;
  for (const x of facts.map((x) => clip(x, 400))) {
    // Price-blind parts can still join into one ("Free trial; Pro support"): such a line is made price-blind as a whole.
    const f = mentionsPrice(x) ? priceBlind(x) : x;
    if (!f || mentionsPrice(f)) continue;
    if (used + f.length > FACTS_BUDGET) break;
    kept.push(f);
    used += f.length;
  }
  return kept;
}

/** One F13 request: the visitor's words first, since they name the kind of picture, then the facts, then the design. */
export function buildDrawRequest(words: string, brand: Brand, company: CompanyContext): string {
  const facts = relevantFacts(words, brand, company).map((f) => `- ${f}`).join("\n");
  return `${words}\n\nFacts about ${brand.identity.name} to draw from. Use only these and invent nothing:\n${facts}\n\n${designSystemInWords(brand)}`;
}

/**
 * F13's drawing in the brand. Diagrams, maps and cards snap to the palette, their white page becoming the brand's
 * background. Illustrations (F13 marks them with data-component-id) keep their shading, and since F13 letters them
 * in many near-black tones meant for white paper, they keep dark ink on the brand's lightest color. Their hue is the
 * lead color the request named for emphasis, as in the diagrams; mascots keep the hue rule they were drawn with.
 */
export function paintInBrand(svg: string, brand: Brand): string {
  if (!drewAnObject(svg)) return applyBrandToSvg(svg, brand, "chart").svg;
  const byLight = brand.tokens.colors.map((c) => c.hex).sort((a, b) => relativeLuminance(parseColor(b)!) - relativeLuminance(parseColor(a)!));
  const readable = contrastRatio(parseColor(byLight[0])!, parseColor(byLight.at(-1)!)!) >= 4.5;
  const [paper, ink] = readable ? [byLight[0], byLight.at(-1)!] : ["#ffffff", "#111111"];
  // Without a text color the recoloring letters in the primary, so the ink joins the palette as one.
  const colors = brand.tokens.colors.some((c) => c.role === "text")
    ? brand.tokens.colors.map((c) => (c.role === "text" ? { ...c, hex: ink } : c))
    : [...brand.tokens.colors, { hex: ink, name: "Ink", role: "text" as const, usage: "" }];
  const inked = { ...brand, tokens: { ...brand.tokens, colors } };
  return applyBrandToSvg(svg, inked, "illustration", leadColor(brand) ?? brandHueColor(brand)).svg.replace(/<svg\b[^>]*>/, (open) => `${open}<rect width="100%" height="100%" fill="${paper}"/>`);
}

const list = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : (items[0] ?? ""));
/** "Headquartered in New York, NY, with offices in ..." -> "New York, NY". */
const place = (hq: string) => sentence(short(hq)).replace(/^headquartered in\s+/i, "").split(/,\s*with\b|;/)[0].trim();

/**
 * Five things worth drawing, each built on a named fact of this company, phrased the way F13's own examples
 * are ("Create a simple product sheet for a bike in our brand's design system with four feature callouts").
 * Never pricing: a suggestion whose names or features would ask for prices gives way to the next one.
 */
export function drawSuggestions(brand: Brand, company: CompanyContext): DrawSuggestion[] {
  const name = brand.identity.name;
  const products = company.products.filter((p) => short(p.name));
  const parts = (p: CompanyContext["products"][number]) => p.features.map(short).filter((f) => f && f.length <= 40).slice(0, 4);
  const lead = products[0];
  const explained = products.find((p) => p !== lead && parts(p).length >= 2) ?? lead;
  const rivals = company.positioning.competitors.map((c) => short(c.name)).filter(Boolean).slice(0, 2);
  const hq = company.overview.headquarters ? place(company.overview.headquarters.text) : "";
  // A feature with a name of its own, not one that is also a product.
  const feature = products.flatMap((p) => p.features.map((f) => ({ f: short(f), p }))).find(({ f }) => f && f.length <= 40 && !products.some((p) => says(f, p.name)));
  const pillars = company.messaging.pillars.slice(0, 5);
  // F13's product sheet is a picture of a physical product: asked for a launcher it drew a car. Software goes on a screen.
  const onScreen = lead && /\b(software|saas|apps?|platform|api|cloud|ai|models?|launcher|digital|online|web|data|database|security|developers?|agents?)\b/i.test(`${company.overview.category.text} ${lead.description}`);
  const all: (DrawSuggestion | null)[] = [
    // Worded like the pipeline's pictures (src/lib/visuals/plan.ts): "Explain how ... with a labelled diagram" came back as a car.
    lead ? { label: `Product sheet: ${short(lead.name)}`, request: `Product sheet diagram of ${short(lead.name)}${onScreen ? " on a laptop screen" : ""} in ${name}'s design system${parts(lead).length ? `, with ${list(parts(lead))} labelled as feature callouts` : ", with four feature callouts"}.` } : null,
    explained ? { label: `How ${short(explained.name)} works`, request: `Flowchart of how ${short(explained.name)} works${parts(explained).length ? `, one labelled step each for ${list(parts(explained))}` : ", step by step"}.` } : null,
    rivals.length === 2 ? { label: `${name} vs ${rivals[0]} and ${rivals[1]}`, request: `Compare ${name} with ${rivals[0]} and ${rivals[1]} in an infographic: what each one is and what sets ${name} apart.` } : null,
    hq ? { label: `Where ${name} is based`, request: `Design a card showing where ${name} is based, with a map focused on ${hq}.` } : null,
    feature ? { label: `Launch card: ${feature.f}`, request: `Design a launch card announcing ${feature.f} in ${short(feature.p.name)}, with a short headline and three benefits.` } : null,
    // For a thin context, ending with what every company context and brand has, so there are always five.
    pillars.length >= 2 ? { label: `What ${name} stands for`, request: `Visualize what ${name} stands for as a mind map with its ${pillars.length} messaging pillars as branches.` } : null,
    company.overview.founded ? { label: `${name}'s story`, request: `Create a timeline of ${name}'s story, from its founding to today.` } : null,
    { label: `What ${name} does`, request: `Flowchart of what ${name} does, from the problem it solves to the result.` },
    { label: `Who ${name} is for`, request: `Break down who ${name} is for with an infographic.` },
    { label: `${name}'s style sheet`, request: `Design a one-page style sheet of ${name}'s design system: its colors, type and shapes.` },
    { label: `Poster: ${name}`, request: `Design a poster with ${name}'s promise as the headline.` },
    { label: `Social card: ${name}`, request: `Design a social card introducing ${name} in its own voice.` },
  ];
  return all.filter((s): s is DrawSuggestion => s !== null && !asksForPrices(s.request)).slice(0, 5).map((s) => ({ label: clip(s.label, 60), request: clip(s.request, MAX_WORDS) }));
}

// Scripts, foreignObject and handlers could run once the SVG is downloaded and opened; outside references would load.
const LOCAL_REF = /^(#|data:image\/(png|jpe?g|gif|webp);base64,)/i;
const OUTSIDE_URL = /url\(\s*(?!['"]?\s*#)[^)]*\)/gi;
const IMAGE_SET = /(?:-\w+-)?image-set\([^)]*\)/gi; // takes plain strings as URLs
const TAG = /<([^\s<>\/!?="']+)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>"']+))?)*)(\s*\/?)>/g;
const ATTR = /\s+([^\s=>/]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>"']+))?/g;
// The rest of a tag, where a quoted value may hold ">".
const IN_TAG = String.raw`(?:[^>"']|"[^"]*"|'[^']*')*?`;
// Elements that run, embed or animate, whole or as a stray tag; a nested foreignObject leaves its iframe behind otherwise.
// Animations can set a link to javascript: after the fact, with an entity hiding the attribute's name ("&#104;ref");
// none of the stored F13 drawings animates or embeds.
const PREFIX = String.raw`(?:[^\s<>/:="']+:)?`;
const ACTIVE = String.raw`${PREFIX}(?:script|foreignObject|iframe|embed|object|set|animate\w*)`;
const ELEMENT = new RegExp(String.raw`<(${ACTIVE})\b${IN_TAG}(?:\/>|>[\s\S]*?<\/\1\s*>)`, "gi");
const STRAY = new RegExp(String.raw`<\/?${ACTIVE}\b${IN_TAG}>`, "gi");
const STYLE = new RegExp(String.raw`(<${PREFIX}style\b${IN_TAG}>)([\s\S]*?)(<\/${PREFIX}style\s*>)`, "gi");

/** CSS that loads nothing. Character references and escapes go first, since they can spell url( or @import. */
const quietCss = (css: string) => css
  .replace(/&#\w+;?|\\(?:[0-9a-f]{1,6}\s?|[\s\S])/gi, "")
  .replace(/@import[^;]*;?/gi, "")
  .replace(IMAGE_SET, "none")
  .replace(OUTSIDE_URL, "none")
  .replace(/(?:url\(\s*(?!['"]?\s*#)|image-set\()[\s\S]*$/i, "") // one left unclosed, which CSS closes at the end
  .replace(/[a-z][\w+.-]*:\/\/[^\s"'();]*/gi, ""); // an address left over from a broken function

/** One pass of removals. */
// Comments, processing instructions and CDATA are no markup to the checks below: a quote or "</style>" inside one hides
// the tags after it, inside a style element one splits url( or @import, and a stylesheet instruction after </svg> loads.
// F13 writes comments only, and they draw nothing.
const NOT_MARKUP = /<!--[\s\S]*?(?:-->|$)|<\?[\s\S]*?(?:\?>|$)|<!\[CDATA\[[\s\S]*?(?:\]\]>|$)|<![^>]*>?/g;

function strip(svg: string): string {
  return svg
    .replace(NOT_MARKUP, "")
    .replace(ELEMENT, "")
    .replace(STRAY, "")
    .replace(STYLE, (_m, open: string, css: string, close: string) => `${open}${quietCss(css.replace(/<[^>]*>?/g, ""))}${close}`)
    .replace(TAG, (tag: string, name: string, attrs: string, end: string) => {
      const kept = attrs.replace(ATTR, (attr: string, key: string, value?: string) => {
        const k = key.toLowerCase();
        const v = (value ?? "").replace(/^["']|["']$/g, "");
        // A character reference or a CSS escape could spell javascript: or url( past the checks below; F13 never writes one.
        if (/^(?:[\w-]+:)?on/.test(k) || /&#|\\/.test(v)) return "";
        if (k === "ping" || (/^(?:[^:]+:)?(?:href|src)$/.test(k) && !LOCAL_REF.test(v.trim()))) return "";
        if (/^xmlns(?::|$)/.test(k) && !/^http:\/\/www\.w3\.org\/(?:2000\/svg|1999\/xlink)$/.test(v)) return "";
        const quiet = attr.replace(IMAGE_SET, "none").replace(OUTSIDE_URL, "none");
        return /url\(\s*(?!['"]?\s*#)|image-set\(/i.test(quiet) ? "" : quiet;
      });
      return kept === attrs ? tag : `<${name}${kept}${end}>`;
    });
}

const MAX_PASSES = 10;

/** The SVG without anything that runs or loads: scripts, foreignObject, animations, event handlers and outside references. */
export function sanitizeSvg(svg: string): string {
  // Removing one piece can join its neighbours into a new tag or url(, so passes repeat until nothing changes. Each pass
  // undoes one level of such nesting and reads the whole drawing; one still changing after ten is built to get through,
  // and refusing it keeps the server from looping on it for minutes.
  let out = svg;
  for (let pass = 0; pass < MAX_PASSES; pass++) {
    const next = strip(out);
    if (next === out) return out;
    out = next;
  }
  throw new Error(`the drawing still changed after ${MAX_PASSES} cleaning passes`);
}

/** Drawings of the last hour, all and per visitor address, and visitors' drawings in flight per address. */
export type DrawLimits = { byAddress: Map<string, number[]>; all: number[]; drawing: Map<string, number> };
/** Who asks: the address the reverse proxy saw, and whether the proxy found the access code (it deletes a forged header). */
export type Visitor = { address: string; authorized: boolean };
export type Refusal = { message: string; retryAfterS?: number };

/**
 * The visitor's address as the reverse proxy saw it: X-Real-Ip, else the last X-Forwarded-For entry. An IPv6 address
 * counts by its /64, the block one connection gets: every address in it is the same visitor.
 */
export function clientAddress(headers: Headers): string {
  const real = headers.get("x-real-ip")?.trim();
  const address = real || (headers.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean).at(-1);
  return address ? network(address) : "unknown";
}

/** "2001:db8:1:2::12b" -> "2001:db8:1:2::/64"; IPv4, also written as IPv6 ("::ffff:198.51.100.7"), stays as it is. */
function network(address: string): string {
  const a = address.toLowerCase().replace(/^\[([^\]]*)\](?::\d+)?$/, "$1").replace(/%.*$/, "");
  if (!a.includes(":")) return a;
  const mapped = a.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (mapped) return mapped[1];
  // An IPv4 ending ("64:ff9b::192.0.2.1") is the last two groups; "::" stands for as many zero groups as are missing.
  const hex = a.replace(/(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/, (_m, p: string, q: string, r: string, t: string) => `${(+p * 256 + +q).toString(16)}:${(+r * 256 + +t).toString(16)}`);
  const halves = hex.split("::");
  const groups = (part: string) => (part ? part.split(":") : []);
  const [left, right] = [groups(halves[0]), groups(halves[1] ?? "")];
  const full = halves.length === 2 ? [...left, ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right] : left;
  if (halves.length > 2 || full.length !== 8 || !full.every((g) => /^[0-9a-f]{1,4}$/.test(g))) return a;
  return `${full.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":")}::/64`;
}

const inMinutes = (s: number) => (s <= 60 ? "a minute" : `${Math.ceil(s / 60)} minutes`);

/**
 * Start one drawing, or refuse it with when the next one is possible. The hourly cap counts everyone, and visitors stop
 * 20 short of it. A visitor also gets 20 an hour, two at a time, and four at a time with all other visitors together;
 * holders of the access code do not, since at a venue they share one address with everyone.
 */
export function takeDrawing(limits: DrawLimits, visitor: Visitor, now = Date.now()): Refusal | null {
  limits.all = limits.all.filter((t) => now - t < HOUR_MS);
  for (const [a, times] of limits.byAddress) {
    const recent = times.filter((t) => now - t < HOUR_MS);
    if (recent.length) limits.byAddress.set(a, recent);
    else limits.byAddress.delete(a);
  }
  // Seconds until there is room under the cap again: until the drawing that reached it is an hour old.
  const wait = (times: number[], cap: number) => Math.max(1, Math.ceil((times[times.length - cap] + HOUR_MS - now) / 1000));
  const cap = visitor.authorized ? DRAWINGS_PER_HOUR : DRAWINGS_PER_HOUR - KEPT_FOR_HOLDERS;
  if (limits.all.length >= cap) {
    const s = wait(limits.all, cap);
    return { message: `The studio has drawn ${cap} pictures this hour, its limit${visitor.authorized ? "" : " for visitors"}. Try again in ${inMinutes(s)}.`, retryAfterS: s };
  }
  if (!visitor.authorized) {
    // Visitors' drawings wait in F13's queue with the brand builder's: however many addresses send them, four at most.
    if ([...limits.drawing.values()].reduce((sum, n) => sum + n, 0) >= VISITOR_DRAWINGS_AT_ONCE) return { message: "The studio is busy, try again in a minute.", retryAfterS: 60 };
    const inFlight = limits.drawing.get(visitor.address) ?? 0;
    if (inFlight >= DRAWINGS_AT_ONCE_PER_ADDRESS) return { message: "Two drawings at a time: two from your address are still being drawn." };
    const mine = limits.byAddress.get(visitor.address) ?? [];
    if (mine.length >= DRAWINGS_PER_ADDRESS) {
      const s = wait(mine, DRAWINGS_PER_ADDRESS);
      return { message: `That makes ${DRAWINGS_PER_ADDRESS} drawings from you this hour, the limit per visitor. Try again in ${inMinutes(s)}.`, retryAfterS: s };
    }
    limits.byAddress.set(visitor.address, [...mine, now]);
    limits.drawing.set(visitor.address, inFlight + 1);
  }
  limits.all.push(now);
  return null;
}

/** The visitor's drawing is over, drawn or failed: the next one may start. */
export function doneDrawing(limits: DrawLimits, visitor: Visitor): void {
  if (visitor.authorized) return;
  const left = (limits.drawing.get(visitor.address) ?? 0) - 1;
  if (left > 0) limits.drawing.set(visitor.address, left);
  else limits.drawing.delete(visitor.address);
}
