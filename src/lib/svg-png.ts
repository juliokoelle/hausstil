// Render SVG to PNG with the local Chrome, for places that cannot show SVG (Slack).
import { chromium } from "playwright-core";
import { chromeOptions } from "./chrome.ts";
import type { Browser } from "playwright-core";

let browser: Promise<Browser> | null = null;

// A browser that failed to start or crashed is forgotten, so the next picture starts a fresh one.
function getBrowser(): Promise<Browser> {
  if (browser) return browser;
  const launching: Promise<Browser> = chromium.launch(chromeOptions()).then(
    (b) => {
      b.on("disconnected", () => {
        if (browser === launching) browser = null;
      });
      return b;
    },
    (e: unknown) => {
      if (browser === launching) browser = null;
      throw e;
    },
  );
  browser = launching;
  return launching;
}

export async function svgToPng(svg: string, size = 512, background = "#ffffff"): Promise<Buffer> {
  const page = await (await getBrowser()).newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 2 });
  try {
    const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
    // The SVG is loaded as an image, so nothing inside it can run.
    await page.setContent(
      `<html><body style="margin:0;display:grid;place-items:center;width:${size}px;height:${size}px;background:${background}">` +
        `<img src="${src}" style="max-width:92%;max-height:92%"></body></html>`,
    );
    await page.waitForFunction(() => Array.from(document.images).every((i) => i.complete));
    return await page.screenshot({ type: "png" });
  } finally {
    await page.close();
  }
}

/**
 * Cut a rendered character out of its flat background: the region connected to the image edge
 * that looks like the background becomes transparent, with a soft edge so glows stay glows.
 * Dark parts inside the body (a visor) are not connected to the edge and stay opaque.
 */
export async function keyBackground(image: Buffer, mimeType: string): Promise<Buffer> {
  const page = await (await getBrowser()).newPage();
  try {
    const src = `data:${mimeType};base64,${image.toString("base64")}`;
    const png = await page.evaluate(async (source: string) => {
      const img = new Image();
      img.src = source;
      await img.decode();
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const frame = ctx.getImageData(0, 0, w, h);
      const p = frame.data;
      // Background color: the median of the border pixels, per channel.
      const border: number[][] = [];
      for (let x = 0; x < w; x += 4) for (const y of [0, h - 1]) border.push([p[(y * w + x) * 4], p[(y * w + x) * 4 + 1], p[(y * w + x) * 4 + 2]]);
      for (let y = 0; y < h; y += 4) for (const x of [0, w - 1]) border.push([p[(y * w + x) * 4], p[(y * w + x) * 4 + 1], p[(y * w + x) * 4 + 2]]);
      const median = (i: number) => border.map((c) => c[i]).sort((a, b) => a - b)[border.length >> 1];
      const bg = [median(0), median(1), median(2)];
      const HARD = 34; // closer than this to the background: fully transparent
      const SOFT = 120; // between HARD and SOFT: partly transparent (glow, soft edge)
      const dist = (i: number) => Math.hypot(p[i] - bg[0], p[i + 1] - bg[1], p[i + 2] - bg[2]);
      const seen = new Uint8Array(w * h);
      const queue = new Int32Array(w * h);
      let head = 0;
      let tail = 0;
      const push = (n: number) => {
        if (!seen[n] && dist(n * 4) < SOFT) {
          seen[n] = 1;
          queue[tail++] = n;
        }
      };
      for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
      while (head < tail) {
        const n = queue[head++];
        const i = n * 4;
        const d = dist(i);
        const a = d <= HARD ? 0 : (d - HARD) / (SOFT - HARD);
        // Remove the background's share from the color, so a glow keeps its own hue.
        if (a > 0) for (let c = 0; c < 3; c++) p[i + c] = Math.max(0, Math.min(255, (p[i + c] - bg[c] * (1 - a)) / a));
        p[i + 3] = Math.round(a * 255);
        const x = n % w;
        if (x > 0) push(n - 1);
        if (x < w - 1) push(n + 1);
        if (n >= w) push(n - w);
        if (n < w * (h - 1)) push(n + w);
      }
      ctx.putImageData(frame, 0, 0);
      return canvas.toDataURL("image/png");
    }, src);
    return Buffer.from(png.split(",")[1], "base64");
  } finally {
    await page.close();
  }
}

/** Put an image with transparency onto a solid background, so a model sees it as it will be shown. */
export async function flattenOnto(image: Buffer, mimeType: string, background: string): Promise<Buffer> {
  const page = await (await getBrowser()).newPage();
  try {
    const src = `data:${mimeType};base64,${image.toString("base64")}`;
    const png = await page.evaluate(async ({ source, bg }: { source: string; bg: string }) => {
      const img = new Image();
      img.src = source;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      return canvas.toDataURL("image/png");
    }, { source: src, bg: background });
    return Buffer.from(png.split(",")[1], "base64");
  } finally {
    await page.close();
  }
}

export async function closePngRenderer(): Promise<void> {
  if (browser) await (await browser).close();
  browser = null;
}
