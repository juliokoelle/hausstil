// Capture raw brand signals from a live website: a screenshot plus computed
// styles of visible elements. Uses the locally installed Google Chrome, so no
// browser download is needed. Runs only on the user's machine.
import { chromium } from "playwright-core";
import { chromeOptions } from "../chrome.ts";
import { collectSignalsInPage, hideOverlaysInPage } from "./page-signals.ts";
import type { PageSignals } from "./page-signals.ts";

export type Capture = {
  url: string;
  finalUrl: string;
  capturedAt: string;
  viewport: { width: number; height: number };
  screenshot: Buffer; // PNG, above the fold
  fullPage: Buffer; // PNG, capped height
  signals: PageSignals;
};

const VIEWPORT = { width: 1440, height: 900 };
const FULL_PAGE_MAX_HEIGHT = 5000;

export async function capture(url: string): Promise<Capture> {
  const target = normalizeUrl(url);
  const browser = await chromium.launch(chromeOptions());
  try {
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: 1,
      locale: "en-US",
    });
    const page = await context.newPage();
    try {
      await page.goto(target, { waitUntil: "networkidle", timeout: 30_000 });
    } catch {
      // Some sites never go idle (analytics, websockets). Fall back to load.
      await page.goto(target, { waitUntil: "load", timeout: 30_000 });
    }
    await page.waitForTimeout(1200); // let entrance animations settle
    await page.evaluate(hideOverlaysInPage);
    await page.waitForTimeout(150);

    const screenshot = await page.screenshot({ type: "png" });
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    const fullPage = await page.screenshot({
      type: "png",
      clip: { x: 0, y: 0, width: VIEWPORT.width, height: Math.min(height, FULL_PAGE_MAX_HEIGHT) },
    });
    const signals = await page.evaluate(collectSignalsInPage);

    return {
      url: target,
      finalUrl: page.url(),
      capturedAt: new Date().toISOString(),
      viewport: VIEWPORT,
      screenshot,
      fullPage,
      signals,
    };
  } finally {
    await browser.close();
  }
}

export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const parsed = new URL(withScheme);
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(`Unsupported protocol: ${parsed.protocol}`);
  }
  return parsed.toString();
}
