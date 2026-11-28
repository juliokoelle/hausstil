// Draw a visual plan with F13 and put the brand on every picture.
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

export async function renderVisuals(plan: VisualPlan, brand: Brand, onDone?: (v: RenderedVisual) => void): Promise<RenderedVisual[]> {
  const jobs = [
    ...(["waving", "thinking", "celebrating"] as const).map((pose) => ({
      id: `mascot-${pose}`,
      title: `${plan.mascot.name}, ${pose}`,
      kind: "mascot" as const,
      request: plan.mascot.poses[pose],
      basedOn: plan.mascot.concept,
    })),
    ...plan.visuals.map((v) => ({ ...v })),
  ];
  return Promise.all(
    jobs.map(async (job): Promise<RenderedVisual> => {
      try {
        const drawing = await draw(job.request);
        const { svg, mapping } = applyBrandToSvg(drawing.svg, brand, job.kind === "mascot" ? "illustration" : "chart");
        // Exact palette checks apply to charts, diagrams and maps; illustrations keep their shading on purpose.
        const checkScore = job.kind === "mascot" ? null : checkDeterministic(brand, stylesFromMarkup(svg)).score;
        const done = { ...job, raw: drawing.svg, branded: svg, mapping, checkScore, ms: drawing.ms };
        onDone?.(done);
        return done;
      } catch (e) {
        const failed = { ...job, raw: "", branded: "", mapping: {}, checkScore: null, ms: 0, error: (e as Error).message };
        onDone?.(failed);
        return failed;
      }
    }),
  );
}
