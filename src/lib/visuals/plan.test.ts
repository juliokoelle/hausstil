import { test } from "node:test";
import assert from "node:assert/strict";
import { F13_FORM, designSystemInWords, finishPlan, isPricingPicture, mentionsPrice, planningContext, priceBlind, refillNote } from "./plan.ts";
import type { VisualPlan } from "./plan.ts";
import { drewAnObject, paintPicture, picturesToWrite, unusedPictureFiles, withPictures } from "./render.ts";
import type { RenderedVisual } from "./render.ts";
import { leadColor } from "../brand/apply-svg.ts";
import { sampleBrand } from "../brand/fixture.ts";
import type { CompanyContext } from "../context/schema.ts";
import type { VisualsIndex } from "../repo.ts";

const SITE = "https://lumen.example/";
const fact = (text: string) => ({ text, source: SITE, confidence: 0.9 });
const company: CompanyContext = {
  overview: { whatTheyDo: fact("Roasts small batches of coffee."), category: fact("Coffee subscription"), mission: null, founded: fact("Founded in 2019 in Lisbon."), headquarters: fact("Lisbon, Portugal"), stage: null },
  products: [{ name: "Lumen Daily", description: "A weekly coffee subscription.", features: ["Morning Drop", "Roast Tracker", "Pause Anytime"], source: SITE }],
  pricing: { model: fact("Subscription"), plans: [{ name: "Daily", price: "€12 a week", includes: "One bag", source: SITE }] },
  customers: { idealCustomer: fact("Commuters who start early."), named: [{ name: "Kiosk Co", detail: "Office kiosks", source: SITE }], proofPoints: [] },
  positioning: { differentiators: [], competitors: [{ name: "Bean Box", detail: "Slower delivery.", source: SITE }], outsideView: [] },
  people: [],
  messaging: { pillars: [], wordsTheyUse: [], wordsTheyAvoid: [], claims: [] },
  openQuestions: [],
};

test("a price is a currency amount, a rate per month, seat or year, a pricing model or a plan tier; funding and dynamic pricing are not", () => {
  const prices = ["$10", "€12 a week", "9.99 EUR", "$149+", "$10/month", "1,000 credits/month", "per seat", "per-user pricing", "billed annually", "monthly credit plans", "Pro tier", "depending on tier", "free plan", "paid plans", "Raycast Pro subscription", "Free, Pro and Teams", "Free/Pro/Teams", "flat-rate pricing", "pay-as-you-go", "a one-time Powerpack purchase"];
  for (const s of prices) assert.equal(mentionsPrice(s), true, s);
  const none = ["raised $15M", "a $1B valuation", "€1.5B", "$20 million Series A", "€20k in initial capital", "US$33.2 billion in revenue", "dynamic pricing software", "Pricing management", "AI-supported dynamic pricing", "Sales (proposals, pricing, and digital signatures)", "16 Tier 1 and Tier 2 markets", "top-tier investors", "a weekly coffee subscription", "Strategize business plans", "the team plans to ship", "18.6% higher revenue per user (ARPU)", "day/week/month navigation", "50 deploys/day", "Free and open source"];
  for (const s of none) assert.equal(mentionsPrice(s), false, s);
});

test("price-blind text keeps its other words and names no price", () => {
  assert.equal(priceBlind("ClickHouse Cloud is the most affordable way to run ClickHouse, starting at $50/month."), "ClickHouse Cloud is the most affordable way to run ClickHouse.");
  assert.equal(priceBlind("Special financing on purchases of $149+ everywhere PayPal is accepted"), "Special financing on purchases everywhere PayPal is accepted");
  assert.equal(priceBlind("Prize pools (e.g., €10,000 for BIG BERLIN HACK)"), "Prize pools");
  assert.equal(priceBlind("Semantic-search rival priced at $7.00 per 1,000 search requests (pure pay-as-you-go); beats Tavily on conceptual queries."), "Semantic-search rival; beats Tavily on conceptual queries.");
  assert.equal(priceBlind("Brow claims most users cite the $10/month Pro tier and the cloud-sync account requirement."), "");
  assert.equal(priceBlind("Raised $60M Series B at a $1B valuation."), "Raised $60M Series B at a $1B valuation.");
  assert.equal(priceBlind("AI-supported dynamic pricing and yield optimization"), "AI-supported dynamic pricing and yield optimization");
  for (const s of ["Free for one, Teams for all", "Basic at $300/mo vs. per-seat competitors, flat-rate cost efficiency", "Plans: Free, Pro ($8/month) and Team ($12/user/month)", "its PAYG tier has no SLA, and its free tier refreshes slowly"]) {
    assert.equal(mentionsPrice(priceBlind(s)), false, s);
  }
});

test("a picture about prices or plan tiers is dropped, one that names pricing as a product step is kept", () => {
  const pic = (title: string, request: string, basedOn = "products") => isPricingPicture({ title, request, basedOn });
  assert.equal(pic("Individual Monthly Pricing Tiers", "bar chart of Raycast individual plans by monthly price in USD: Free 0, Pro 10, Plus 20, Max 50"), true);
  assert.equal(pic("Who Raycast is for", "Network diagram of Raycast for whom: Free for individuals; Pro adds unlimited AI; Teams adds shared extensions"), true);
  assert.equal(pic("Raycast plans compared", "Network diagram of Raycast: individuals, teams"), true);
  assert.equal(pic("Where Raycast stands", "2x2 matrix of Mac launchers, horizontal axis from one-time purchase to subscription: Raycast subscription; Alfred one-time purchase"), true);
  assert.equal(pic("Lumen at a glance", "Product sheet diagram of Lumen Daily: Pause Anytime: skip a week for $2/month"), true);
  assert.equal(pic("Lumen at a glance", "Product sheet diagram of Lumen Daily", "pricing plans"), true);
  assert.equal(pic("How Arbio works", "Flowchart of how Arbio works: owner hands over the apartment -> AI-supported dynamic pricing sets daily rates -> guests book"), false);
  assert.equal(pic("How dynamic pricing works", "Flowchart of Arbio's pricing management: market data -> dynamic pricing -> daily rate changes"), false);
  assert.equal(pic("End-to-end installer workflow", "Flowchart of how Reonic works: lead capture -> roof survey -> Sales (proposals, pricing, and digital signatures) -> installation"), false);
  assert.equal(pic("Lumen milestones", "Timeline of Lumen milestones: 2019 founded; 2022 raised $15M; 2024 valued at €1.5B"), false);
  assert.equal(pic("How a payment flows", "Flowchart of how checkout works: cart -> billing address -> payment -> receipt"), false);
  assert.equal(pic("Reonic's expansion plans", "Map of Europe marking France as the next market"), false);
});

test("amounts written with a space, other currencies and rates in thousands are prices; so are fees, discounts, free credits and member prices", () => {
  for (const s of ["€ 12 a week", "$ 49 per user", "US$ 10", "₹499", "49 SEK", "120 NOK", "$5k annually", "€2k a month", "a 1.5% international transaction fee plus a 3% to 4% currency conversion spread", "referrals receive a 10% discount", "pays a 30% commission", "OAuth sign-in with 1,000 free monthly credits", "Two-month Free Trial Pack for Managed Customers", "free trials to start", "founding-member pricing", "a founding-member price", "APIs are priced by usage"]) {
    assert.equal(mentionsPrice(s), true, s);
  }
  for (const s of ["€20k in initial capital", "US$33.2 billion in revenue", "raised $60 million", "99% fewer false positives", "5.2% higher D7 retention", "Free and open source", "16 Tier 1 and Tier 2 markets", "a three tier architecture", "Top tier investors", "competitively priced"]) {
    assert.equal(mentionsPrice(s), false, s);
  }
  // The planner and the studio read them blind: PayPal's fees and Raycast's affiliate terms are gone, the rest stays.
  for (const s of ["Criticized by OFX for high cross-border business costs—a 1.5% international transaction fee plus a 3% to 4% currency conversion spread—and a lack of local account details.", "Affiliate Program pays a 30% commission on all payments from referred Raycast Pro users, while referrals receive a 10% discount.", "OAuth sign-in with 1,000 free monthly credits"]) {
    assert.equal(mentionsPrice(priceBlind(s)), false, s);
  }
  assert.equal(priceBlind("Instant answers, with free trials to start, for every team."), "Instant answers, for every team.");
});

test("a picture that compares prices or asks what something costs is dropped, whatever its title says", () => {
  const pic = (title: string, request: string) => isPricingPicture({ title, request, basedOn: "positioning" });
  assert.equal(pic("Where Tavily stands", "2x2 matrix of search APIs, horizontal axis from low price to high price, vertical axis from shallow to deep: Tavily top right; Exa top left"), true);
  assert.equal(pic("Where Tavily stands", "2x2 matrix of search APIs, horizontal axis from cheap to expensive: Tavily; Exa"), true);
  assert.equal(pic("Positioning", "2x2 matrix of security platforms with Coverage on the horizontal axis and Setup & Pricing on the vertical axis: Aikido top right; Snyk top left"), true, "aikido's old matrix");
  assert.equal(pic("PayPal and Wise", "Network diagram of cross-border payments: PayPal 1.5% international transaction fee plus 3% to 4% conversion spread; Wise mid-market rate"), true);
  assert.equal(pic("Getting started", "Network diagram of the search APIs: Tavily 1,000 free monthly credits; Exa free credits to start"), true);
  for (const words of ["What does Raycast cost?", "A chart of how much Aikido costs per developer", "Compare PayPal's transaction fees with Wise", "A matrix of Tavily's rivals from cheap to expensive"]) assert.equal(pic(words, words), true, words);
  assert.equal(pic("Where Raycast stands", "2x2 matrix of Mac launchers, horizontal axis from low automation to high automation: Raycast; Alfred"), false);
  for (const words of ["Show how much time Raycast saves", "How much faster ClickHouse is than Postgres", "Compare Tavily with Exa"]) assert.equal(pic(words, words), false, words);
});

test("tiers that rank markets or architectures, floor plans and plans for a year are no prices", () => {
  const pic = (title: string, request = title) => isPricingPicture({ title, request, basedOn: "" });
  for (const title of ["Map of Almedia's Tier 1 and Tier 2 markets", "Show The Delta's floor plans", "A three-tier architecture of ClickHouse", "A three tier diagram", "Reonic's plans for 2027", "Top tier customers"]) assert.equal(pic(title), false, title);
  assert.equal(pic("Almedia's reach across Tier 1 markets", "Map of the world marking Germany, the UK and the US as Tier 1 markets"), false);
  for (const title of ["Raycast's tiers", "Plans compared", "How Vonage's APIs are priced", "The Pro tier"]) assert.equal(pic(title), true, title);
});

test("the planner reads the company blind to prices: no plans, no open questions, no price in any text", () => {
  const c = structuredClone(company);
  c.overview.stage = fact("Raised $15M in 2024.");
  c.products[0].features = ["Morning Drop", "Pause Anytime (free for the first month, then $2/month)", "Gift cards from €25", "Team plan for offices"];
  c.positioning.outsideView = [fact("Brow claims most users switching away cite the $10/month Pro tier and the cloud-sync account requirement."), fact("Reviewers praise the roast tracker.")];
  c.positioning.competitors[0].detail = "Slower delivery, priced at €14 per bag.";
  c.openQuestions = ["What does the Pro plan cost?"];
  const ctx = planningContext(sampleBrand, c);
  assert.equal("pricing" in ctx.company, false);
  assert.equal("openQuestions" in ctx.company, false);
  for (const s of ["€12", "$10", "$2", "€25", "€14", "Pro tier", "Team plan", "Pro plan"]) assert.equal(JSON.stringify(ctx).includes(s), false, s);
  assert.deepEqual(ctx.company.products[0].features, ["Morning Drop", "Pause Anytime", "Gift cards"]);
  assert.equal(ctx.company.products[0].description, "A weekly coffee subscription.");
  assert.deepEqual(ctx.company.positioning.outsideView.map((f) => f.text), ["Reviewers praise the roast tracker."]);
  assert.equal(ctx.company.positioning.competitors[0].detail, "Slower delivery.");
  assert.equal(ctx.company.overview.stage?.text, "Raised $15M in 2024.", "funding stays");
  assert.equal(ctx.company.positioning.outsideView[0].source, SITE);
});

test("too few pictures after pricing and repeats are dropped: the planner hears what went and which kinds are open", () => {
  const planned: VisualPlan = {
    visuals: [
      { id: "daily-sheet", title: "Lumen Daily at a glance", kind: "sheet", request: "Product sheet diagram of Lumen Daily: three callouts", basedOn: "products" },
      { id: "plans", title: "Plans by price", kind: "matrix", request: "2x2 matrix of plans: Daily €12 a week", basedOn: "products" },
      { id: "daily-sheet-again", title: "Lumen Daily again", kind: "sheet", request: "Product sheet diagram of Lumen Daily: two callouts", basedOn: "products" },
      { id: "roast-to-door", title: "From roast to door", kind: "flow", request: "Flowchart of how Lumen Daily works: roast -> pack -> door", basedOn: "products" },
    ],
  };
  const kept = finishPlan(planned, sampleBrand);
  assert.deepEqual(kept.visuals.map((v) => v.id), ["daily-sheet", "roast-to-door"]);
  const note = refillNote(planned, kept) ?? "";
  assert.match(note, /^Only 2 of your pictures can be drawn\. Dropped: "Plans by price" \(about prices\), "Lumen Daily again" \(a repeat\)\./);
  assert.match(note, /kinds, one each and only where the context has the facts: "matrix", "map", "timeline", "infographic"\./);
  assert.equal(refillNote(planned, { visuals: [...kept.visuals, ...kept.visuals] }), null, "4 pictures are enough");
});

test("a finished plan has no pricing, one picture per kind in story order, each request led by its kind and in the brand", () => {
  const plan: VisualPlan = {
    visuals: [
      { id: "who-drinks-it", title: "Who drinks Lumen", kind: "infographic", request: "who uses Lumen Daily for what: commuters -> coffee at the door. Named customers: Kiosk Co.", basedOn: "customers" },
      { id: "daily-sheet", title: "Lumen Daily at a glance", kind: "sheet", request: "Product sheet diagram of Lumen Daily: the product name in the center with three feature callouts around it: Morning Drop: at the door by 7; Roast Tracker: roast date on every bag; Pause Anytime: skip a week", basedOn: "products" },
      { id: "plans", title: "Plans by price", kind: "matrix", request: "2x2 matrix of plans: Daily €12 a week", basedOn: "pricing" },
      { id: "daily-sheet-again", title: "Lumen Daily again", kind: "sheet", request: "Product sheet diagram of Lumen Daily: two feature callouts", basedOn: "products" },
      { id: "roast-to-door", title: "From roast to door", kind: "flow", request: "Flowchart of how Lumen Daily works: roast at night -> pack -> at the door by 7", basedOn: "products" },
    ],
  };
  const done = finishPlan(plan, sampleBrand).visuals;
  assert.deepEqual(done.map((v) => v.id), ["daily-sheet", "roast-to-door", "who-drinks-it"]);
  for (const v of done) {
    assert.ok(v.request.startsWith(F13_FORM[v.kind]), v.request);
    assert.ok(v.request.includes("\n\nPrimary color #c8553d for emphasis. Design system of Lumen Coffee:"), v.request);
  }
  assert.ok(done[2].request.startsWith("Network diagram of who uses Lumen Daily for what"), "the missing form words were added");
});

test("the last gate: a request that names a price once the design system is added is dropped too, and the planner hears why", () => {
  const plan: VisualPlan = { visuals: [{ id: "roast-to-door", title: "From roast to door", kind: "flow", request: "Flowchart of how Lumen Daily works: roast -> pack -> door", basedOn: "products" }] };
  assert.equal(finishPlan(plan, sampleBrand).visuals.length, 1);
  const priced = structuredClone(sampleBrand);
  priced.voice.traits = ["Transparent pricing", ...priced.voice.traits];
  assert.equal(mentionsPrice(designSystemInWords(priced)), true);
  const kept = finishPlan(plan, priced);
  assert.deepEqual(kept.visuals, []);
  assert.match(refillNote(plan, kept) ?? "", /Dropped: "From roast to door" \(about prices\)\./);
});

test("the design system in words names palette and roles, fonts, corners and tone", () => {
  const words = designSystemInWords(sampleBrand);
  assert.match(words, /^Primary color #c8553d for emphasis\. Design system of Lumen Coffee: text #1b1a17, background #f6f1e9, secondary #7a8b6f\./);
  assert.match(words, /Fonts: Fraunces for headings, Inter for body text\./);
  assert.match(words, /Corner radius 12px, pill-shaped tags\./);
  assert.match(words, /Tone: warm, plain, early-morning calm\./);
});

test("a grey brand asks for no emphasis; otherwise the first visible color by role leads", () => {
  const grey = structuredClone(sampleBrand);
  grey.tokens.colors = [
    { hex: "#000000", name: "Ink", role: "primary", usage: "" },
    { hex: "#fffcf6", name: "Paper", role: "background", usage: "" },
  ];
  assert.match(designSystemInWords(grey), /^Design system of Lumen Coffee: primary #000000, background #fffcf6\./);
  assert.doesNotMatch(designSystemInWords(grey), /for emphasis/);
  grey.tokens.colors.push({ hex: "#DDF299", name: "Lime", role: "accent", usage: "" });
  assert.match(designSystemInWords(grey), /^Accent color #ddf299 for emphasis\. Design system of Lumen Coffee: primary #000000, background #fffcf6\./);
});

test("the emphasis color F13 is asked for is the painter's lead color, also where a near-white looks saturated", () => {
  const tavily = structuredClone(sampleBrand);
  tavily.tokens.colors = [
    { hex: "#fffcf6", name: "Paper", role: "background", usage: "" },
    { hex: "#3c3a39", name: "Ink", role: "text", usage: "" },
    { hex: "#1f1e1e", name: "Coal", role: "primary", usage: "" },
    { hex: "#5f8072", name: "Moss", role: "accent", usage: "" },
    { hex: "#81b09a", name: "Sage", role: "secondary", usage: "" },
  ];
  assert.equal(leadColor(tavily), "#81b09a");
  assert.match(designSystemInWords(tavily), /^Secondary color #81b09a for emphasis\. Design system of Lumen Coffee: background #fffcf6, text #3c3a39, primary #1f1e1e, accent #5f8072\./);
});

test("an object F13 drew is told apart from a diagram", () => {
  assert.equal(drewAnObject(`<svg><g id="component-1" data-component-id="1"><!--car body--><path d="M0 0"/></g></svg>`), true);
  assert.equal(drewAnObject(`<svg><rect data-role="background"/><text data-role="title">How Lumen works</text></svg>`), false);
});

test("a redraw keeps the mascot, replaces the pictures and leaves behind only files no picture uses", () => {
  const before: VisualsIndex = {
    mascot: { name: "Kip", concept: "A keycap", personality: "Quick", chosen: "r1-1" },
    visuals: [
      { id: "pricing-tiers-chart", title: "Plans", kind: "chart", request: "bar chart", basedOn: "pricing", checkScore: 100, file: "visuals/pricing-tiers-chart.svg" },
      { id: "headquarters-map", title: "Lisbon", kind: "map", request: "map", basedOn: "headquarters", checkScore: 100, file: "visuals/headquarters-map.svg" },
    ],
  };
  const pic = (id: string, kind: RenderedVisual["kind"], error?: string): RenderedVisual => ({ id, title: id, kind, request: `Map of ${id}`, basedOn: "facts", raw: error ? "" : "<svg/>", branded: error ? "" : "<svg/>", mapping: {}, checkScore: error ? null : 100, ms: 1, ...(error ? { error } : {}) });
  const after = withPictures(before, [pic("daily-sheet", "sheet"), pic("headquarters-map", "map"), pic("who-drinks-it", "infographic", "F13 drew an object instead of a diagram")]);
  assert.deepEqual(after.mascot, before.mascot);
  assert.deepEqual(after.visuals.map((v) => [v.id, v.kind, v.file, v.error ?? null]), [
    ["daily-sheet", "sheet", "visuals/daily-sheet.svg", null],
    ["headquarters-map", "map", "visuals/headquarters-map.svg", null],
    ["who-drinks-it", "infographic", "visuals/who-drinks-it.svg", "F13 drew an object instead of a diagram"],
  ]);
  assert.equal("raw" in after.visuals[0], false, "the index holds no SVG markup");
  assert.deepEqual(
    unusedPictureFiles(["pricing-tiers-chart.svg", "headquarters-map.svg", "daily-sheet.svg", "who-drinks-it.svg", "raw", "notes.txt"], after),
    ["pricing-tiers-chart.svg", "who-drinks-it.svg"],
  );
});

test("a redraw replaces the pictures only when 3 or more were drawn, repainted when the brand changed while F13 drew", () => {
  const raw = `<svg><rect width="100" height="50" fill="#ffffff" data-role="background"/><rect x="10" y="10" width="40" height="20" fill="#c8553d"/><text x="30" y="24" font-size="11" text-anchor="middle" fill="#000000">Roast</text></svg>`;
  const pic = (id: string, error?: string): RenderedVisual => ({ id, title: id, kind: "flow", request: "Flowchart of", basedOn: "facts", raw: error ? "" : raw, branded: error ? "" : paintPicture(raw, sampleBrand).branded, mapping: {}, checkScore: error ? null : 100, ms: 1, ...(error ? { error } : {}) });
  assert.equal(picturesToWrite([pic("a"), pic("b"), pic("c", "F13 429")], sampleBrand, sampleBrand), null, "2 drawn: the pictures from before stay");
  const drawn = [pic("a"), pic("b"), pic("c")];
  assert.equal(picturesToWrite(drawn, sampleBrand, sampleBrand), drawn);
  const corrected = structuredClone(sampleBrand);
  corrected.version = "1.1";
  corrected.tokens.colors = corrected.tokens.colors.map((c) => (c.role === "background" ? { ...c, hex: "#fdfaf3" } : c));
  const repainted = picturesToWrite([...drawn, pic("d", "F13 429")], sampleBrand, corrected) ?? [];
  assert.match(repainted[0].branded, /<rect width="100" height="50" fill="#fdfaf3"/);
  assert.doesNotMatch(repainted[0].branded, /#f6f1e9/, "nothing of the brand from before");
  assert.equal(repainted[0].checkScore, paintPicture(raw, corrected).checkScore);
  assert.equal(repainted[3].error, "F13 429");
});
