// Draw with F13 and put the brand on every picture.
import type { Brand } from "../brand/schema.ts";
import { applyBrandToSvg } from "../brand/apply-svg.ts";
import { checkDeterministic, stylesFromMarkup } from "../check/deterministic.ts";
import { draw } from "../f13.ts";
import type { VisualsIndex } from "../repo.ts";
import type { PictureKind, VisualPlan } from "./plan.ts";

export type RenderedVisual = {
  id: string;
  title: string;
  kind: "mascot" | PictureKind;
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

/** F13 marks the parts of a drawn object with data-component-id; diagrams, charts and maps have none. */
export function drewAnObject(svg: string): boolean {
  return /\bdata-component-id=/.test(svg);
}

/** A picture of the company in the brand: painted as a diagram and checked on the exact palette. */
export function paintPicture(raw: string, brand: Brand): Pick<RenderedVisual, "branded" | "mapping"> & { checkScore: number } {
  const { svg, mapping } = applyBrandToSvg(raw, brand, "chart");
  return { branded: svg, mapping, checkScore: checkDeterministic(brand, stylesFromMarkup(svg)).score };
}

export async function drawOne(job: Job, brand: Brand): Promise<RenderedVisual> {
  try {
    const drawing = await draw(job.request);
    // A picture of the company must be a diagram: an object in its place is a misread request (a car for a launcher).
    if (job.kind !== "mascot" && drewAnObject(drawing.svg)) throw new Error("F13 drew an object instead of a diagram");
    // Illustrations keep their shading on purpose, so the exact palette check is only for diagrams, charts and maps.
    if (job.kind !== "mascot") return { ...job, raw: drawing.svg, ...paintPicture(drawing.svg, brand), ms: drawing.ms };
    const { svg, mapping } = applyBrandToSvg(drawing.svg, brand, "illustration");
    return { ...job, raw: drawing.svg, branded: svg, mapping, checkScore: null, ms: drawing.ms };
  } catch (e) {
    return { ...job, raw: "", branded: "", mapping: {}, checkScore: null, ms: 0, error: (e as Error).message };
  }
}

/** Pictures of the company: product sheet, flows, positioning, maps, timelines, who uses it. */
export function drawPictures(plan: VisualPlan, brand: Brand, onDone?: (v: RenderedVisual) => void | Promise<void>): Promise<RenderedVisual[]> {
  return Promise.all(plan.visuals.map(async (v) => {
    const done = await drawOne(v, brand);
    await onDone?.(done);
    return done;
  }));
}

/** Fewer drawn than this and a redraw leaves the pictures from before: F13 shares its key with the running app. */
export const MIN_REDRAWN = 3;

/**
 * What a redraw writes: null when fewer than MIN_REDRAWN pictures were drawn, else the pictures, repainted from their F13
 * originals when the brand got a new version while F13 drew, so they never land in the brand from before.
 */
export function picturesToWrite(drawn: RenderedVisual[], drawnWith: Brand, now: Brand): RenderedVisual[] | null {
  if (drawn.filter((v) => !v.error).length < MIN_REDRAWN) return null;
  if (now.version === drawnWith.version) return drawn;
  return drawn.map((v) => (v.error ? v : { ...v, ...paintPicture(v.raw, now) }));
}

/** The index after a redraw: the mascot as it is, the new pictures in their place, files under brand/visuals/. */
export function withPictures(index: VisualsIndex, drawn: RenderedVisual[]): VisualsIndex {
  return {
    mascot: index.mascot,
    visuals: [
      ...index.visuals.filter((v) => v.kind === "mascot"),
      ...drawn.map((v) => ({ id: v.id, title: v.title, kind: v.kind, request: v.request, basedOn: v.basedOn, checkScore: v.checkScore, ...(v.error ? { error: v.error } : {}), file: `visuals/${v.id}.svg` })),
    ],
  };
}

/** SVG files in brand/visuals (or its raw/) that no drawn picture of the index uses any more. */
export function unusedPictureFiles(files: string[], index: VisualsIndex): string[] {
  const used = new Set(index.visuals.filter((v) => !v.error && v.kind !== "mascot").map((v) => v.file.replace(/^.*\//, "")));
  return files.filter((f) => f.endsWith(".svg") && !used.has(f));
}
