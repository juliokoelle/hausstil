// Draw with F13 and put the brand on every picture.
import type { Brand } from "../brand/schema.ts";
import { applyBrandToSvg } from "../brand/apply-svg.ts";
import { checkDeterministic, stylesFromMarkup } from "../check/deterministic.ts";
import { draw } from "../f13.ts";
import type { VisualPlan } from "./plan.ts";

export type RenderedVisual = {
  id: string;
  title: string;
  kind: "mascot" | "chart" | "diagram" | "map";
  request: string;
  basedOn: string;
  raw: string;
  branded: string;
  mapping: Record<string, string>;
  checkScore: number | null;
  ms: number;
  error?: string;
};

type Job = { id: string; title: string; kind: RenderedVisual["kind"]; request: string; basedOn: string };

export async function drawOne(job: Job, brand: Brand): Promise<RenderedVisual> {
  try {
    const drawing = await draw(job.request);
    const { svg, mapping } = applyBrandToSvg(drawing.svg, brand, job.kind === "mascot" ? "illustration" : "chart");
    // Exact palette checks apply to charts, diagrams and maps; illustrations keep their shading on purpose.
    const checkScore = job.kind === "mascot" ? null : checkDeterministic(brand, stylesFromMarkup(svg)).score;
    return { ...job, raw: drawing.svg, branded: svg, mapping, checkScore, ms: drawing.ms };
  } catch (e) {
    return { ...job, raw: "", branded: "", mapping: {}, checkScore: null, ms: 0, error: (e as Error).message };
  }
}

/** Pictures of the company: charts, diagrams and maps. */
export function drawPictures(plan: VisualPlan, brand: Brand, onDone?: (v: RenderedVisual) => void | Promise<void>): Promise<RenderedVisual[]> {
  return Promise.all(plan.visuals.map(async (v) => {
    const done = await drawOne(v, brand);
    await onDone?.(done);
    return done;
  }));
}
