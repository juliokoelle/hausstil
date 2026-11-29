import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DRAWINGS_AT_ONCE_PER_ADDRESS, DRAWINGS_PER_ADDRESS, DRAWINGS_PER_HOUR, KEPT_FOR_HOLDERS, MAX_WORDS, VISITOR_DRAWINGS_AT_ONCE,
  asksForPrices, buildDrawRequest, cleanWords, clientAddress, doneDrawing, drawSuggestions, paintInBrand, relevantFacts, sanitizeSvg, takeDrawing,
} from "./draw-request.ts";
import type { DrawLimits, Visitor } from "./draw-request.ts";
import { rgbToHsl } from "./brand/apply-svg.ts";
import { sampleBrand } from "./brand/fixture.ts";
import type { Brand } from "./brand/schema.ts";
import { parseColor } from "./check/color.ts";
import type { CompanyContext } from "./context/schema.ts";
import { designSystemInWords, mentionsPrice } from "./visuals/plan.ts";

const SITE = "https://lumen.example/";
const fact = (text: string) => ({ text, source: SITE, confidence: 0.9 });

const company: CompanyContext = {
  overview: {
    whatTheyDo: fact("Roasts small batches of coffee and delivers them before work."),
    category: fact("Coffee subscription app and roastery"),
    mission: fact("Make the first cup of the day worth getting up for."),
    founded: fact("Founded in 2019 in Lisbon."),
    headquarters: fact("Headquartered in Lisbon, Portugal, with a roastery in Porto."),
    stage: fact("Seed stage."),
  },
  products: [
    { name: "Lumen Daily (Subscription)", description: "A weekly coffee subscription for commuters.", features: ["Morning Drop", "Roast Tracker", "Pause Anytime", "Grind Picker", "A feature with a name far too long to be a callout"], source: SITE },
    { name: "Lumen Cold Brew", description: "Bottled cold brew for warm days.", features: ["Nitro Cans", "Oat Milk Blend"], source: SITE },
  ],
  pricing: { model: fact("Subscription"), plans: [{ name: "Daily", price: "€12 a week", includes: "One bag", source: SITE }] },
  customers: { idealCustomer: fact("Commuters who start early."), named: [{ name: "Kiosk Co", detail: "Office kiosks", source: SITE }], proofPoints: [fact("40,000 cups a week.")] },
  positioning: {
    differentiators: [fact("Roasted the night before delivery"), fact("Every bag tracks its roast date")],
    competitors: [{ name: "Bean Box (US)", detail: "Larger catalogue, slower delivery.", source: SITE }, { name: "Morning Co", detail: "Supermarket brand.", source: SITE }, { name: "Third Wave", detail: "Café chain.", source: SITE }],
    outsideView: [],
  },
  people: [{ name: "Ana Lima", role: "Founder", source: SITE }],
  messaging: { pillars: [{ title: "Early", message: "Ready before the city is.", source: SITE }, { title: "Fresh", message: "Roasted last night.", source: SITE }], wordsTheyUse: [], wordsTheyAvoid: [], claims: [] },
  openQuestions: [],
};

const thin: CompanyContext = {
  ...company,
  overview: { ...company.overview, mission: null, founded: null, headquarters: null, stage: null },
  products: [],
  positioning: { differentiators: [], competitors: [], outsideView: [] },
  messaging: { ...company.messaging, pillars: [] },
};

/** A brand named like a real one, with only these products (name, features) and competitors. */
const named = (name: string, products: [string, string[]][], competitors: string[]): [Brand, CompanyContext] => [
  { ...sampleBrand, identity: { ...sampleBrand.identity, name } },
  {
    ...company,
    products: products.map(([product, features]) => ({ name: product, description: `What ${product} does.`, features, source: SITE })),
    positioning: { ...company.positioning, competitors: competitors.map((c) => ({ name: c, detail: `What ${c} does.`, source: SITE })) },
  },
];
const suggestion = (brand: Brand, context: CompanyContext, label: RegExp) => drawSuggestions(brand, context).find((s) => label.test(s.label))!.request;

test("the visitor's words are one trimmed line of at most 300 characters", () => {
  assert.equal(cleanWords("  Draw a map\n\tof   Lisbon \u0000 "), "Draw a map of Lisbon");
  assert.equal(cleanWords("x".repeat(400))?.length, MAX_WORDS);
  assert.equal(cleanWords("   "), null);
  assert.equal(cleanWords(42), null);
});

test("five suggestions, each on a named fact, short enough to send, never about prices", () => {
  const s = drawSuggestions(sampleBrand, company);
  assert.equal(s.length, 5);
  assert.deepEqual(s.map((x) => x.label), [
    "Product sheet: Lumen Daily",
    "How Lumen Cold Brew works",
    "Lumen Coffee vs Bean Box and Morning Co",
    "Where Lumen Coffee is based",
    "Launch card: Morning Drop",
  ]);
  assert.match(s[0].request, /^Product sheet diagram of Lumen Daily on a laptop screen in Lumen Coffee's design system, with Morning Drop, Roast Tracker, Pause Anytime and Grind Picker labelled/);
  assert.match(s[1].request, /^Flowchart of how Lumen Cold Brew works/, "the wording F13 draws as a diagram, not as an object");
  assert.match(s[3].request, /map focused on Lisbon, Portugal\.$/);
  for (const x of s) {
    assert.ok(x.request.length <= MAX_WORDS && x.label.length <= 60);
    assert.doesNotMatch(`${x.label} ${x.request}`, /pric|plan|€/i);
    assert.equal(asksForPrices(x.request), false, "no suggestion is one the server refuses");
    assert.equal(cleanWords(x.request), x.request, "a suggestion survives the server's cleaning unchanged");
  }
  assert.deepEqual(drawSuggestions(sampleBrand, company), s, "the same brand always gets the same five");
});

test("a thin context still gets five suggestions", () => {
  const s = drawSuggestions(sampleBrand, thin);
  assert.equal(s.length, 5);
  assert.equal(s[0].label, "What Lumen Coffee does");
});

test("each suggestion brings the facts it is about", () => {
  const [sheet, how, versus, where, launch] = drawSuggestions(sampleBrand, company);
  const facts = (words: string) => relevantFacts(words, sampleBrand, company).join("\n");
  assert.match(facts(sheet.request), /Lumen Daily: A weekly coffee subscription/);
  assert.match(facts(how.request), /Lumen Cold Brew: Bottled cold brew/);
  assert.match(facts(versus.request), /Bean Box: Larger catalogue/);
  assert.match(facts(versus.request), /Morning Co: Supermarket brand/);
  assert.doesNotMatch(facts(versus.request), /Third Wave/, "only the competitors that were named");
  assert.match(facts(versus.request), /What sets Lumen Coffee apart: Roasted the night before delivery/);
  assert.match(facts(where.request), /Headquarters: Headquartered in Lisbon/);
  assert.match(facts(launch.request), /Lumen Daily: .*Morning Drop/, "a feature brings its product");
  assert.doesNotMatch(facts(launch.request), /Morning Co/, "the feature Morning Drop is no rival Morning Co");
});

test("a word the company's own names share picks no rival or other product (tavily.com, gradium.ai, almedia.co)", () => {
  const [tavily, tavilyContext] = named("Tavily", [["Tavily Web Access & Search API (Tavily Search)", ["Real-time web search", "Structured outputs"]], ["Tavily Extract API", ["Multi-URL extraction", "PDF extraction"]]], ["Exa", "Brave Search API", "Perplexity Search API"]);
  const facts = (words: string, brand: Brand, context: CompanyContext) => relevantFacts(words, brand, context).join("\n");
  for (const words of [suggestion(tavily, tavilyContext, /^Product sheet/), suggestion(tavily, tavilyContext, /^Launch card/)]) {
    assert.match(facts(words, tavily, tavilyContext), /Tavily Web Access & Search API:/);
    assert.doesNotMatch(facts(words, tavily, tavilyContext), /Brave|Perplexity/, `"search" is Tavily's own: ${words}`);
  }
  assert.match(facts("Compare Tavily with Brave", tavily, tavilyContext), /Brave Search API:/);
  assert.doesNotMatch(facts("Compare Tavily with Brave", tavily, tavilyContext), /Perplexity/);

  const [gradium, gradiumContext] = named("Gradium", [["Text-to-Speech (TTS)", ["Instant voices", "Phone numbers read right"]], ["Voice Design", ["Text-prompted voice creation"]], ["Voice Cloning", ["Instant voice clone"]]], ["ElevenLabs", "Bland Speech (Bland AI)"]);
  const sheet = suggestion(gradium, gradiumContext, /^Product sheet: Text-to-Speech/);
  assert.match(sheet, /design system/);
  assert.match(facts(sheet, gradium, gradiumContext), /Text-to-Speech:/);
  assert.doesNotMatch(facts(sheet, gradium, gradiumContext), /Bland Speech|Voice Design/, "neither \"speech\" nor \"design system\" names them");
  assert.match(facts("How does Voice Design work", gradium, gradiumContext), /Voice Design:/);
  assert.doesNotMatch(facts("How does Voice Design work", gradium, gradiumContext), /Voice Cloning/, "\"voice\" is shared");
  assert.match(facts("Gradium versus Bland", gradium, gradiumContext), /Bland Speech:/);

  const [almedia, almediaContext] = named("Almedia", [["Freecash", ["Matching algorithm", "Milestone rewards"]]], ["Versus Systems", "Chartboost"]);
  assert.doesNotMatch(facts(suggestion(almedia, almediaContext, /^Product sheet/), almedia, almediaContext), /Versus Systems/, "\"design system\" is no Versus Systems");
  assert.doesNotMatch(facts("Almedia versus Chartboost", almedia, almediaContext), /Versus Systems/);
  assert.match(facts("Almedia versus Chartboost", almedia, almediaContext), /Chartboost:/);
  assert.match(facts("Compare Almedia with Versus Systems", almedia, almediaContext), /Versus Systems:/);

  // raycast.com has a feature called "System": every "design system" said it.
  const [raycast, raycastContext] = named("Raycast", [["Raycast Notes", ["Quick capture"]], ["Raycast Launcher", ["Raycast AI", "System"]]], []);
  assert.doesNotMatch(facts("Design a one-page style sheet of Raycast's design system", raycast, raycastContext), /Raycast Launcher/);
});

test("no price or plan reaches F13, also where a feature is called Pricing management", () => {
  const priced = structuredClone(company);
  priced.products[0].features = ["Pricing management", "Morning Drop", "Roast Tracker", "Grind Picker"];
  priced.positioning.competitors[0].detail = "Larger catalogue at $25/user/mo, slower delivery.";
  priced.positioning.differentiators.unshift(fact("Published flat-rate pricing"));
  priced.messaging.pillars.push({ title: "Simple, Transparent Usage-Based Pricing", message: "Charge only for what is used.", source: SITE });
  const [sheet, , versus] = drawSuggestions(sampleBrand, priced);
  assert.match(sheet.request, /Pricing management/, "a feature that sets prices is no price, and its product sheet stays");
  for (const words of [sheet.request, versus.request, "What Lumen Coffee stands for", "A cheerful poster"]) {
    const request = buildDrawRequest(words, sampleBrand, priced);
    assert.equal(mentionsPrice(request), false, words);
    assert.doesNotMatch(request, /Plans:|€12|\$25|\/user\/mo|flat-rate|Usage-Based/, words);
  }
  const facts = (words: string) => relevantFacts(words, sampleBrand, priced).join("\n");
  assert.match(facts(sheet.request), /Features: Pricing management; Morning Drop/);
  assert.match(facts(versus.request), /Bean Box: Larger catalogue, slower delivery\./, "the rest of a priced text stays");
  assert.match(facts(versus.request), /What sets Lumen Coffee apart: Roasted the night before delivery;/);
  assert.match(facts("What Lumen Coffee stands for"), /\nSimple: Charge only for what is used\./);
  // Clean parts that join into a tier list are made price-blind as a line; the product stays.
  const tiers = structuredClone(company);
  tiers.products[0].features = ["Free trial", "Pro support"];
  const joined = relevantFacts("Lumen Daily", sampleBrand, tiers).join("\n");
  assert.equal(mentionsPrice(joined), false, joined);
  assert.match(joined, /Lumen Daily: A weekly coffee subscription/);
});

test("the studio draws no pricing picture: such words are refused, a suggestion that would ask gives way", () => {
  for (const words of ["A chart of the subscription plans", "Compare Lumen's pricing with Bean Box", "Show the Pro plan", "Daily costs €12 a week"]) assert.equal(asksForPrices(words), true, words);
  for (const words of ["How Arbio's dynamic pricing works", "Illustrate Full Service with Pricing management labelled", "A floor plan of the roastery", "A map of Lisbon"]) assert.equal(asksForPrices(words), false, words);
  const freePlan = structuredClone(company);
  freePlan.products[0].features = ["Morning Drop", "Free plan", "Roast Tracker", "Grind Picker"];
  const s = drawSuggestions(sampleBrand, freePlan);
  assert.equal(s.length, 5);
  assert.ok(!s.some((x) => asksForPrices(x.request)));
  assert.ok(!s.some((x) => x.label === "Product sheet: Lumen Daily"), "the sheet would list the Free plan");
  assert.equal(relevantFacts("A chart of the subscription plans", sampleBrand, company).join("\n").includes("€12"), false, "plans are never a fact");
});

test("words that compare prices or ask what something costs are refused; tiers of markets, floor plans and plans for a year are not", () => {
  for (const words of ["What does Raycast cost?", "A chart of how much Aikido costs per developer", "Compare PayPal's transaction fees with Wise", "A matrix of Tavily's rivals from cheap to expensive", "A 2x2 matrix with an axis from low price to high price", "Lumen at € 12 a week", "Lumen for $5k annually"]) {
    assert.equal(asksForPrices(words), true, words);
  }
  for (const words of ["Map of Almedia's Tier 1 and Tier 2 markets", "Show The Delta's floor plans", "A three-tier architecture of ClickHouse", "Reonic's plans for 2027", "Show how much time Raycast saves", "How much faster ClickHouse is than Postgres"]) {
    assert.equal(asksForPrices(words), false, words);
  }
});

test("offers without an amount never reach F13: free credits, a free trial pack, member prices, fees and discounts", () => {
  const offers = structuredClone(company);
  offers.products[0].features = ["Morning Drop", "OAuth sign-in with 1,000 free monthly credits", "Two-month Free Trial Pack for Managed Customers", "Founding-member price for the first people on the waitlist"];
  offers.positioning.differentiators.unshift(fact("Referrals receive a 10% discount"));
  offers.positioning.competitors[0].detail = "Charges a 1.5% international transaction fee plus a 3% to 4% currency conversion spread.";
  for (const words of ["Lumen Daily", "Compare Lumen Coffee with Bean Box"]) {
    const request = buildDrawRequest(words, sampleBrand, offers);
    assert.equal(mentionsPrice(request), false, words);
    assert.doesNotMatch(request, /free monthly credits|Free Trial|Founding-member|10% discount|transaction fee/i, words);
  }
  assert.match(relevantFacts("Lumen Daily", sampleBrand, offers).join("\n"), /Features: Morning Drop\./, "the product stays");
  assert.match(relevantFacts("Compare Lumen Coffee with Bean Box", sampleBrand, offers).join("\n"), /Bean Box\./, "a rival whose text named only prices stays as its name");
});

test("facts follow the words: a mind map is no map, nothing named still gets the product", () => {
  const facts = (words: string) => relevantFacts(words, sampleBrand, company).join("\n");
  assert.match(facts("A mind map of what Lumen stands for"), /Early: Ready before the city is/);
  assert.doesNotMatch(facts("A mind map of what Lumen stands for"), /Headquarters/);
  assert.doesNotMatch(facts("A poster for the cold brew"), /€12/);
  assert.match(facts("A cheerful poster"), /Lumen Daily: A weekly coffee subscription/);
  assert.match(relevantFacts("A cheerful poster", sampleBrand, thin).join("\n"), /What Lumen Coffee does: Roasts small batches/);
  assert.match(facts("Who are the founders"), /People: Ana Lima, Founder/);
  assert.match(facts("A timeline of the company's history"), /Founded in 2019 in Lisbon/);
});

test("the request starts with the words, then the facts, then the design system the planned pictures use", () => {
  const words = "Design a card showing where Lumen Coffee is based, with a map focused on Lisbon, Portugal.";
  const request = buildDrawRequest(words, sampleBrand, company);
  assert.ok(request.startsWith(`${words}\n\nFacts about Lumen Coffee`));
  assert.ok(request.endsWith(`\n\n${designSystemInWords(sampleBrand)}`));
  assert.match(request, /\n\nPrimary color #c8553d for emphasis\. Design system of Lumen Coffee: text #1b1a17, background #f6f1e9, secondary #7a8b6f\./, "the lead color in a sentence of its own");
  assert.ok(request.indexOf("Headquarters:") < request.indexOf("Primary color #c8553d"));
  assert.equal(buildDrawRequest(words, sampleBrand, company), request, "deterministic");
});

test("a diagram's white page becomes the brand background", () => {
  const svg = paintInBrand(`<svg data-role="x"><rect fill="#ffffff" data-role="background"/><text fill="#000000">Lisbon</text></svg>`, sampleBrand);
  assert.match(svg, /<rect fill="#f6f1e9"/);
  assert.match(svg, /<text fill="#1b1a17"/);
});

test("an illustration of a dark brand keeps dark ink on the brand's lightest color", () => {
  const night = structuredClone(sampleBrand);
  night.tokens.colors = [
    { hex: "#07080a", name: "Night", role: "background", usage: "" },
    { hex: "#ffffff", name: "White", role: "text", usage: "" },
    { hex: "#ff6363", name: "Red", role: "primary", usage: "" },
  ];
  const svg = paintInBrand(`<svg viewBox="0 0 10 10"><g data-component-id="1"><path fill="#050505"/><path fill="#1699f9"/><path fill="#0b7fd4"/></g></svg>`, night);
  assert.match(svg, /^<svg viewBox="0 0 10 10"><rect width="100%" height="100%" fill="#ffffff"\/>/);
  assert.match(svg, /<path fill="#07080a"\/>/, "lettering and outlines stay dark");
  assert.doesNotMatch(svg, /#1699f9|#0b7fd4/, "the main hue moves to the brand's");
  const noText = structuredClone(night);
  noText.tokens.colors = noText.tokens.colors.filter((c) => c.role !== "text").concat({ hex: "#f4f4f4", name: "Paper", role: "surface", usage: "" });
  assert.match(paintInBrand(`<svg><g data-component-id="1"><path fill="#050505"/></g></svg>`, noText), /<path fill="#07080a"\/>/, "a brand without a text color still letters in its darkest color, not its primary");
});

test("an object takes the lead color its request named: tavily's sage, thedelta's magenta, not the hue of a near-white", () => {
  const brand = (...colors: [string, Brand["tokens"]["colors"][number]["role"]][]) => ({ ...sampleBrand, tokens: { ...sampleBrand.tokens, colors: colors.map(([hex, role]) => ({ hex, name: role, role, usage: "" })) } });
  const tavily = brand(["#fffcf6", "background"], ["#f7f7f5", "surface"], ["#3c3a39", "text"], ["#1f1e1e", "primary"], ["#5f8072", "accent"], ["#81b09a", "secondary"], ["#eaeae2", "border"]);
  const thedelta = brand(["#1a182f", "primary"], ["#211e38", "secondary"], ["#e600cf", "accent"], ["#a5008d", "accent"], ["#f7f7fa", "background"], ["#ffffff", "surface"], ["#6d6891", "muted"]);
  // F13's laptop for the "Product sheet" chip: blue screen parts, near-black outlines.
  const laptop = `<svg viewBox="0 0 10 10"><g data-component-id="1"><path fill="#1699f9"/><path fill="#0b7fd4"/><path fill="#050505"/></g></svg>`;
  for (const [b, named, hue] of [[tavily, "Secondary color #81b09a", 152], [thedelta, "Accent color #e600cf", 306]] as const) {
    assert.ok(designSystemInWords(b).startsWith(`${named} for emphasis.`));
    const screen = paintInBrand(laptop, b).match(/<path fill="(#[0-9a-f]{6})"\/>/)?.[1] ?? "";
    assert.ok(Math.abs(rgbToHsl(parseColor(screen)!).h - hue) < 2, `${named}: the screen is ${screen}`);
  }
});

test("sanitizing removes what runs or loads and leaves a clean drawing alone", () => {
  const clean = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 10"><defs><linearGradient id="g"/></defs><rect fill="url(#g)" width="10" height="10" /><use href="#g"/><image href="data:image/png;base64,AAAA"/><text x="1">Once = 5</text></svg>`;
  assert.equal(sanitizeSvg(clean), clean);
  // As F13 writes them: ARIA, comments with arrows, an inline style, clip paths and quoted font names.
  const f13 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 161" role="img" aria-labelledby="d-t" font-family="Saans, 'Helvetica Neue', Helvetica, sans-serif" style="font-variant-numeric:tabular-nums">\n<title id="d-t">How it works</title>\n<rect width="640" height="161" fill="#ffffff" data-role="background"/>\n<!--Step one → Step two--><g data-part="title" clip-path="url(#c-0)" transform="translate(20 49.2) scale(0.66)"><text x="320" y="31.4" font-size="15" text-anchor="middle" paint-order="stroke">Step one</text><path data-component-id="3" fill-rule="evenodd" d="M0 0L5 5Z"/></g></svg>`;
  // Comments draw nothing and can hide markup from the checks, so they go; everything that draws stays as it was.
  assert.equal(sanitizeSvg(f13), f13.replace("<!--Step one → Step two-->", ""));
  const dirty = `<svg onload="alert(1)"><script>alert(2)</script><svg:script>alert(3)</svg:script><SCRIPT src="https://x.example/a.js"/><foreignObject><iframe src="https://x.example"></iframe></foreignObject><a href="javascript:alert(4)"><rect onclick='alert(5)' ONMOUSEOVER=alert(6) fill="red"/></a><image xlink:href="https://x.example/i.png"/><use href="https://x.example/s.svg#a"/><rect style="fill:url(https://x.example/p)" filter="url('#f')"/><style>@import url(https://x.example/f.css); .a{background:url("https://x.example/b.png")}</style><a><set attributeName="href" to="javascript:alert(7)"/></a><image href="data:text/html,hi"/></svg>`;
  const out = sanitizeSvg(dirty);
  assert.doesNotMatch(out, /script|foreignObject|iframe|alert|javascript|x\.example|\bon\w+=/i);
  assert.match(out, /<rect fill="red"\/>/);
  assert.match(out, /style="fill:none"/);
  assert.match(out, /filter="url\('#f'\)"/);
});

test("sanitizing repeats until stable, so pieces that join after a removal are caught too, and drops every animation", () => {
  const probes = [
    `<svg><scr<scr<script/>ipt>ipt>alert(1)</scr<scr<script/>ipt>ipt></svg>`,
    `<svg><scr<scr<scr<script/>ipt>ipt>ipt>alert(1)</scr<scr<scr<script/>ipt>ipt>ipt></svg>`,
    `<svg><foreign<foreignObject/>Object><iframe src="https://x.example"/></foreign<foreignObject/>Object></svg>`,
    `<svg><foreignObject><foreignObject></foreignObject><iframe xmlns="http://www.w3.org/1999/xhtml" srcdoc="&lt;script&gt;alert(1)&lt;/script&gt;"/></foreignObject><object data="https://x.example/o"/></svg>`,
    `<svg><a><set attributeName="&#104;ref" to="javascript:alert(1)"/><text>x</text></a><animateMotion dur="1s"><mpath href="#p"/></animateMotion><animateTransform attributeName="transform"/></svg>`,
    `<svg><set to="a>b" attributeName="href"/><script type="a>b">alert(1)</script><a href="&#106;avascript:alert(1)"><text>x</text></a></svg>`,
    `<svg><s:style xmlns:s="http://www.w3.org/2000/svg">rect{fill:url(https://x.example/a)}</s:style></svg>`,
    `<svg><style>a{fill:u\\72 l(https://x.example/a)} b{fill:ur\\5c l(https://x.example/b)} c{fill:u&#114;l(https://x.example/c)}</style><rect style="fill:u\\72 l(https://x.example/d)"/><rect style="fill:u&#114;l(https://x.example/e)"/></svg>`,
    `<svg><style>rect{background:image-set('https://x.example/a.png' 1x)}</style><rect style="background:-webkit-image-set('https://x.example/b.png' 1x)"/></svg>`,
  ];
  for (const svg of probes) {
    const out = sanitizeSvg(svg);
    assert.doesNotMatch(out, /<\/?\s*(?:[^\s<>/:="']+:)?(?:script|foreignObject|iframe|object|set|animate)|javascript:|alert|https?:\/\/(?!www\.w3\.org\/)/i, svg);
    assert.doesNotMatch(out, /\\|&#/, `no escape or character reference is left to spell url( with: ${svg}`);
    assert.equal(sanitizeSvg(out), out, `a second run changes nothing: ${svg}`);
  }
  assert.equal(sanitizeSvg(probes[4]), "<svg><a><text>x</text></a></svg>");
  // Each pass undoes one level of nesting; a drawing built 50 levels deep is refused instead of cleaned for minutes.
  const deep = `<svg>${"<scr".repeat(50)}<script/>${"ipt>".repeat(50)}</svg>`;
  assert.throws(() => sanitizeSvg(deep), /still changed after 10 cleaning passes/);
});

test("sanitizing catches any namespace prefix, XHTML elements and an unclosed url(: the probes of 29.11. come back inert", () => {
  // Each ran script or loaded an outside URL when the downloaded SVG was opened in Chrome, past the sanitizer of the day.
  const S = `xmlns="http://www.w3.org/2000/svg"`;
  const probes = {
    dottedPrefixScript: `<svg ${S}><x.y:script xmlns:x.y="http://www.w3.org/2000/svg">alert("dotted")</x.y:script></svg>`,
    unicodePrefixScript: `<svg ${S}><é:script xmlns:é="http://www.w3.org/2000/svg">alert("unicode")</é:script></svg>`,
    unicodePrefixOnload: `<svg ${S}><é:svg xmlns:é="http://www.w3.org/2000/svg" onload="alert('onload')"/></svg>`,
    unicodePrefixHref: `<svg ${S}><é:a xmlns:é="http://www.w3.org/2000/svg" href="javascript:alert('href')"><é:rect width="200" height="100" fill="red"/></é:a></svg>`,
    dottedSetHref: `<svg ${S}><a><x.y:set xmlns:x.y="http://www.w3.org/2000/svg" attributeName="href" to="javascript:alert('set')"/><rect width="200" height="100" fill="red"/></a></svg>`,
    dottedAnimate: `<svg ${S}><x.y:animate xmlns:x.y="http://www.w3.org/2000/svg" attributeName="x" dur="1s" onbegin="alert('onbegin')"/></svg>`,
    dottedForeign: `<svg ${S}><x.y:foreignObject xmlns:x.y="http://www.w3.org/2000/svg"><iframe xmlns="http://www.w3.org/1999/xhtml" srcdoc="&lt;script&gt;alert('srcdoc')&lt;/script&gt;"/></x.y:foreignObject></svg>`,
    dottedStyle: `<svg ${S}><x.y:style xmlns:x.y="http://www.w3.org/2000/svg">rect{fill:url(https://x.example/style.png)}</x.y:style><rect width="10" height="10"/></svg>`,
    dottedImport: `<svg ${S}><x.y:style xmlns:x.y="http://www.w3.org/2000/svg">@import url(https://x.example/import.css);</x.y:style></svg>`,
    xhtmlImgSrcset: `<svg ${S}><img xmlns="http://www.w3.org/1999/xhtml" srcset="https://x.example/srcset.png 1x"/></svg>`,
    xhtmlPoster: `<svg ${S}><video xmlns="http://www.w3.org/1999/xhtml" poster="https://x.example/poster.png"/></svg>`,
    xhtmlMetaRefresh: `<svg ${S}><meta xmlns="http://www.w3.org/1999/xhtml" http-equiv="refresh" content="0;url=https://x.example/refresh"/></svg>`,
    xhtmlPreload: `<svg ${S}><link xmlns="http://www.w3.org/1999/xhtml" rel="preload" as="image" imagesrcset="https://x.example/preload.png 1x"/></svg>`,
    prefixedXhtmlImg: `<svg ${S}><h:img xmlns:h="http://www.w3.org/1999/xhtml" srcset="https://x.example/h-srcset.png 1x"/></svg>`,
    unicodeXlinkHref: `<svg ${S} xmlns:é="http://www.w3.org/1999/xlink"><a é:href="javascript:alert('xlink')"><rect width="200" height="100" fill="red"/></a></svg>`,
    unclosedUrlAttr: `<svg ${S}><rect style="fill:url(https://x.example/unclosed-style"/><rect fill="url(https://x.example/unclosed-fill"/></svg>`,
    unclosedImageSet: `<svg ${S}><rect style="background:image-set('https://x.example/unclosed.png' 1x"/></svg>`,
    unclosedUrlCss: `<svg ${S}><style>rect{fill:url(relative.png</style><rect width="10" height="10"/></svg>`,
  };
  for (const [name, svg] of Object.entries(probes)) {
    const out = sanitizeSvg(svg);
    assert.doesNotMatch(out, /<\/?\s*(?:[^\s<>/:="']+:)?(?:script|foreignObject|iframe|embed|object|set|animate)/i, `${name}: nothing that runs, embeds or animates, under any prefix: ${out}`);
    assert.doesNotMatch(out, /\s(?:[^\s<>/:="']+:)?on\w+\s*=|javascript:/i, `${name}: no handler, no javascript: link: ${out}`);
    // An element whose XHTML namespace is gone is an unknown SVG element: no srcset, poster or refresh of it loads.
    for (const [, ns] of out.matchAll(/\sxmlns(?::[^\s=]+)?\s*=\s*["']([^"']*)/g)) assert.match(ns, /^http:\/\/www\.w3\.org\/(?:2000\/svg|1999\/xlink)$/, `${name}: only the SVG and XLink namespaces: ${out}`);
    assert.doesNotMatch(out, /url\(\s*(?!['"]?\s*#)|image-set\(|@import/i, `${name}: no url( but to the drawing itself: ${out}`);
    assert.equal(sanitizeSvg(out), out, `${name}: a second run changes nothing`);
  }
  assert.equal(sanitizeSvg(probes.unicodePrefixHref), `<svg ${S}><é:a xmlns:é="http://www.w3.org/2000/svg"><é:rect width="200" height="100" fill="red"/></é:a></svg>`, "the link goes, the drawing stays");
  assert.equal(sanitizeSvg(probes.xhtmlImgSrcset), `<svg ${S}><img srcset="https://x.example/srcset.png 1x"/></svg>`);
});

test("the client address comes from X-Real-Ip, else the last X-Forwarded-For entry", () => {
  assert.equal(clientAddress(new Headers({ "x-real-ip": "203.0.113.9", "x-forwarded-for": "1.1.1.1" })), "203.0.113.9");
  assert.equal(clientAddress(new Headers({ "x-forwarded-for": "10.0.0.1, 198.51.100.7" })), "198.51.100.7");
  assert.equal(clientAddress(new Headers()), "unknown");
});

test("an IPv6 visitor is its /64: every address of the block is one, written in any form", () => {
  const at = (ip: string) => clientAddress(new Headers({ "x-real-ip": ip }));
  for (const ip of ["2001:db8:1:2::", "2001:db8:1:2::12b", "2001:0DB8:0001:0002:ffff:ffff:ffff:ffff", "[2001:db8:1:2::7]", "2001:db8:1:2:0:0:192.0.2.1", "2001:db8:1:2::1%eth0"]) {
    assert.equal(at(ip), "2001:db8:1:2::/64", ip);
  }
  assert.equal(at("2001:db8:1:3::1"), "2001:db8:1:3::/64", "the next block is someone else");
  assert.equal(at("2001:db8::1"), "2001:db8:0:0::/64");
  assert.equal(clientAddress(new Headers({ "x-forwarded-for": "10.0.0.1, 2001:db8:1:2::5" })), "2001:db8:1:2::/64");
  assert.equal(at("::ffff:198.51.100.7"), "198.51.100.7", "IPv4 written as IPv6 is the IPv4 address");
  assert.equal(at("not-an-address"), "not-an-address");
});

const fresh = (): DrawLimits => ({ byAddress: new Map(), all: [], drawing: new Map() });
const visitor = (address: string): Visitor => ({ address, authorized: false });
const holder = (address: string): Visitor => ({ address, authorized: true });
/** One whole drawing: started, then over. */
const drawOnce = (limits: DrawLimits, who: Visitor, now: number) => {
  const refusal = takeDrawing(limits, who, now);
  if (!refusal) doneDrawing(limits, who);
  return refusal;
};

test("twenty drawings per address an hour, then a clear refusal until the hour has passed", () => {
  const limits = fresh();
  const t0 = 1_000_000;
  for (let i = 0; i < DRAWINGS_PER_ADDRESS; i++) assert.equal(drawOnce(limits, visitor("a"), t0 + i), null);
  const refused = drawOnce(limits, visitor("a"), t0 + 600_000);
  assert.ok(refused);
  assert.match(refused.message, /20 drawings from you this hour.*Try again in 50 minutes/);
  assert.equal(refused.retryAfterS, 3000);
  assert.equal(drawOnce(limits, visitor("b"), t0 + 600_000), null, "another visitor still draws");
  assert.equal(drawOnce(limits, visitor("a"), t0 + 3_600_000), null, "the first drawing has aged out");
});

test("300 addresses of one IPv6 /64 get the twenty of one visitor, sent one after another or all at once", () => {
  const ip = (i: number) => clientAddress(new Headers({ "x-real-ip": `2001:db8:1:2::${i.toString(16)}` }));
  const oneByOne = fresh();
  let drawn = 0;
  for (let i = 0; i < 300; i++) if (!drawOnce(oneByOne, visitor(ip(i)), 1000 + i)) drawn++;
  assert.equal(drawn, DRAWINGS_PER_ADDRESS);
  const atOnce = fresh();
  let started = 0;
  for (let i = 0; i < 300; i++) if (!takeDrawing(atOnce, visitor(ip(i)), 1000)) started++;
  assert.equal(started, DRAWINGS_AT_ONCE_PER_ADDRESS);
  assert.equal(takeDrawing(atOnce, holder("198.51.100.1"), 2000), null, "and the presenter still draws");
});

test("two drawings at a time per address: the third waits until one is drawn or failed", () => {
  const limits = fresh();
  assert.equal(takeDrawing(limits, visitor("a"), 0), null);
  assert.equal(takeDrawing(limits, visitor("a"), 1), null, "two judges behind a venue's address draw at once");
  const refused = takeDrawing(limits, visitor("a"), 2);
  assert.match(refused?.message ?? "", /^Two drawings at a time/);
  assert.equal(refused?.retryAfterS, undefined, "no Retry-After: nobody knows how long F13 takes");
  assert.equal(takeDrawing(limits, visitor("b"), 3), null, "another address draws meanwhile");
  doneDrawing(limits, visitor("a"));
  assert.equal(takeDrawing(limits, visitor("a"), 4), null);
  assert.equal(limits.byAddress.get("a")?.length, 3, "the refused one was not counted");
});

test("visitors have four drawings in flight together, from any number of addresses; holders draw past them", () => {
  const limits = fresh();
  for (const a of ["a", "b", "c", "d"]) assert.equal(takeDrawing(limits, visitor(a), 0), null);
  assert.equal(VISITOR_DRAWINGS_AT_ONCE, 4);
  const busy = takeDrawing(limits, visitor("e"), 1);
  assert.equal(busy?.message, "The studio is busy, try again in a minute.");
  assert.equal(busy?.retryAfterS, 60);
  assert.equal(limits.byAddress.has("e"), false, "a refused drawing is not counted");
  assert.equal(takeDrawing(limits, holder("e"), 2), null, "a holder is accepted while visitors fill the studio");
  doneDrawing(limits, holder("e"));
  doneDrawing(limits, visitor("a"));
  assert.equal(takeDrawing(limits, visitor("e"), 3), null, "one is drawn, the next visitor starts");
});

test("holders of the access code are counted only in the hourly cap, not per address or in flight", () => {
  const limits = fresh();
  for (let i = 0; i < DRAWINGS_PER_ADDRESS; i++) drawOnce(limits, visitor("venue"), i);
  assert.ok(drawOnce(limits, visitor("venue"), 100), "the visitors behind the venue's address have had their twenty");
  assert.equal(takeDrawing(limits, holder("venue"), 101), null, "the presenter behind the same address still draws");
  assert.equal(takeDrawing(limits, holder("venue"), 102), null, "while one of theirs is in flight, too");
  assert.equal(takeDrawing(limits, holder("venue"), 103), null, "and a third");
  assert.equal(limits.byAddress.get("venue")?.length, DRAWINGS_PER_ADDRESS);
  assert.equal(limits.all.length, DRAWINGS_PER_ADDRESS + 3, "but every drawing counts toward the cap");
  doneDrawing(limits, holder("venue"));
  assert.equal(limits.drawing.size, 0);
});

test("visitors stop 20 short of the hourly cap, so holders of the access code still draw; at the cap everyone stops", () => {
  const limits = fresh();
  const visitorCap = DRAWINGS_PER_HOUR - KEPT_FOR_HOLDERS;
  for (let i = 0; i < visitorCap; i++) assert.equal(drawOnce(limits, visitor(`v${Math.floor(i / 10)}`), i), null);
  const refused = drawOnce(limits, visitor("new"), 1000);
  assert.match(refused?.message ?? "", /drawn 280 pictures this hour, its limit for visitors\. Try again in 60 minutes/);
  assert.equal(refused?.retryAfterS, 3600 - 1, "until the first drawing of the hour is an hour old");
  for (let i = 0; i < KEPT_FOR_HOLDERS; i++) assert.equal(drawOnce(limits, holder("presenter"), 1000 + i), null, "the presenter's twenty");
  assert.match(drawOnce(limits, holder("presenter"), 2000)?.message ?? "", /drawn 300 pictures this hour, its limit\. Try/);
  assert.match(drawOnce(limits, visitor("new"), 2000)?.message ?? "", /280 pictures this hour, its limit for visitors\. Try again in 60 minutes/, "the visitors wait until the count is under their cap");
  assert.equal(drawOnce(limits, visitor("new"), 3_600_000 + DRAWINGS_PER_HOUR), null);
  assert.deepEqual([...limits.byAddress.keys()], ["new"], "old addresses are forgotten");
});
