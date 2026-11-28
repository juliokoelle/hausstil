// Company context from inside (own pages) and outside (press, reviews, competitors).
// Every fact carries the URL it comes from and a confidence.
import { z } from "zod";

export const Fact = z.object({
  text: z.string().min(1),
  source: z.string().url(),
  confidence: z.number().min(0).max(1),
});
export type Fact = z.infer<typeof Fact>;

const Named = z.object({ name: z.string(), detail: z.string(), source: z.string().url() });

export const CompanyContextSchema = z.object({
  overview: z.object({
    whatTheyDo: Fact,
    category: Fact,
    mission: Fact.nullable(),
    founded: Fact.nullable(),
    headquarters: Fact.nullable(),
    stage: Fact.nullable(),
  }),
  products: z.array(z.object({ name: z.string(), description: z.string(), features: z.array(z.string()), source: z.string().url() })),
  pricing: z.object({
    model: Fact.nullable(),
    plans: z.array(z.object({ name: z.string(), price: z.string(), includes: z.string(), source: z.string().url() })),
  }),
  customers: z.object({
    idealCustomer: Fact,
    named: z.array(Named),
    proofPoints: z.array(Fact),
  }),
  positioning: z.object({
    differentiators: z.array(Fact),
    competitors: z.array(Named),
    outsideView: z.array(Fact),
  }),
  people: z.array(z.object({ name: z.string(), role: z.string(), source: z.string().url() })),
  messaging: z.object({
    pillars: z.array(z.object({ title: z.string(), message: z.string(), source: z.string().url() })),
    wordsTheyUse: z.array(z.string()),
    wordsTheyAvoid: z.array(z.string()),
    claims: z.array(Fact),
  }),
  openQuestions: z.array(z.string()),
});

export type CompanyContext = z.infer<typeof CompanyContextSchema>;
