// Step 3b of a build, after the brand and the company are understood and before the repository is written: files
// and reference sites only the person has, for this run alone. With them, the brand and the company are understood
// once more, and they win over the website like inside sources; style sites go to the taste as references.
// Skipped or left unanswered, nothing changes and no model is asked.
import type { AnalyzeResult } from "../brand/analyze.ts";
import type { CompanyResult } from "../context/analyze.ts";
import type { Inside } from "../inside.ts";
import type { Answer, Question, RunEvent } from "../pipeline.ts";
import { READERS, mergeInside, readDocs, readStyles } from "./read.ts";
import type { Failed, Readers, StyleRef } from "./read.ts";
import { SOURCES_QUESTION } from "./rules.ts";

/** Understanding the brand and the company once more, from these internal sources. */
export type Understand = { brand: (inside: Inside) => Promise<AnalyzeResult>; company: (inside: Inside) => Promise<CompanyResult> };

export type OwnSources = {
  /** The internal sources from now on: the person's merged in front of the company's, when any could be read. */
  inside: Inside | null;
  /** Understood again with them; null where that was not needed or did not work, and the first result stays. */
  brand: AnalyzeResult | null;
  company: CompanyResult | null;
  styles: StyleRef[];
  event: Extract<RunEvent, { type: "sources" }>;
};

const LEFT_OUT = "Left out: one build reads only so much text and at most 6 images.";

/** Ask for the person's own sources and, if they give some, read them. Null when they skip or let the question pass. */
export async function ownSources(s: {
  ask: (q: Question) => Promise<Answer | null>;
  emit: (e: RunEvent) => void;
  inside: Inside | null;
  understand: Understand;
  readers?: Readers;
}): Promise<OwnSources | null> {
  s.emit({ type: "question", question: SOURCES_QUESTION });
  const answer = await s.ask(SOURCES_QUESTION);
  s.emit({ type: "answered", questionId: SOURCES_QUESTION.id, optionId: answer?.optionId ?? "skip", auto: !answer });
  if (answer?.optionId !== "use") return null;

  const readers = s.readers ?? READERS;
  const urls = answer.urls ?? [];
  // Style sites open in a browser while the files are read and the brand is understood again.
  const looking = readStyles(urls.filter((u) => u.as === "style"), readers);
  const own = await readDocs(answer.files ?? [], urls.filter((u) => u.as === "content"), readers);
  const failed: Failed[] = [...own.failed];
  let inside = s.inside;
  let brand: AnalyzeResult | null = null;
  let company: CompanyResult | null = null;
  if (own.docs.length || own.images.length) {
    const merged = mergeInside(own, s.inside);
    inside = merged.inside;
    failed.push(...merged.left.map((name) => ({ name, reason: LEFT_OUT })));
    const again = <T>(name: string, run: () => Promise<T>) =>
      run().catch((e: unknown) => {
        console.error(`${name} not understood again:`, e instanceof Error ? e.message : e);
        failed.push({ name, reason: "Could not be understood again with your sources, so it stays as the website shows it." });
        return null;
      });
    [brand, company] = await Promise.all([again("The brand", () => s.understand.brand(merged.inside)), again("The company", () => s.understand.company(merged.inside))]);
  }
  const looked = await looking;
  return {
    inside,
    brand,
    company,
    styles: looked.styles,
    event: { type: "sources", read: [...own.read, ...looked.read], failed: [...failed, ...looked.failed], again: Boolean(brand || company) },
  };
}
