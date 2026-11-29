// How light a figure is, measured from its pixels, so its stage can lift a dark figure in dark mode and
// deepen behind a light one in light mode (as the website does since 29 November).

export type Tone = "dark" | "mid" | "light";

/** The mean lightness of a drawing's visible pixels, weighted by their opacity; null when it cannot be read. */
export function measureTone(source: CanvasImageSource): Tone | null {
  try {
    const size = 32;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(source, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);
    let sum = 0;
    let weight = 0;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3] / 255;
      if (a < 0.5) continue;
      sum += a * (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      weight += a;
    }
    if (weight < 8) return null;
    const mean = sum / weight;
    return mean < 0.34 ? "dark" : mean > 0.7 ? "light" : "mid";
  } catch {
    // A picture from elsewhere cannot be read; its stage stays as it is.
    return null;
  }
}
