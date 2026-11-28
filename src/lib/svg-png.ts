// Render SVG to PNG with the local Chrome, for places that cannot show SVG (Slack).
import { chromium } from "playwright-core";
import type { Browser } from "playwright-core";

let browser: Promise<Browser> | null = null;

function getBrowser(): Promise<Browser> {
  browser ??= chromium.launch({ channel: "chrome", headless: true });
  return browser;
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

export async function closePngRenderer(): Promise<void> {
  if (browser) await (await browser).close();
  browser = null;
}
