// Capture raw brand signals from a live website: a screenshot plus computed
// styles of visible elements. Uses the locally installed Google Chrome, so no
// browser download is needed. Public builds run it on the server for strangers'
// URLs, so the browser reaches websites only through the egress proxy (egress.ts).
import { chromium } from "playwright-core";
import { chromeOptions } from "../chrome.ts";
import { normalizeUrl } from "../safe-url.ts";
import { startEgress } from "./egress.ts";
import { collectSignalsInPage, hideOverlaysInPage } from "./page-signals.ts";
import type { PageSignals } from "./page-signals.ts";

export { normalizeUrl };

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

// The proxy already refused these requests. A site that makes them is not read at all.
function assertStayedOutside(refused: string[]): void {
  if (refused.length > 0) throw new Error(`The site tried to reach an internal address (${refused[0]}), so it was not read.`);
}

export async function capture(url: string): Promise<Capture> {
  const target = normalizeUrl(url);
  const egress = await startEgress();
  try {
    const browser = await chromium.launch(chromeOptions(egress.server));
    try {
      const context = await browser.newContext({
        viewport: VIEWPORT,
        deviceScaleFactor: 1,
        locale: "en-US",
        serviceWorkers: "block", // every request goes out fresh, through the proxy
      });
      const page = await context.newPage();
      try {
        await page.goto(target, { waitUntil: "networkidle", timeout: 30_000 });
      } catch {
        // Some sites never go idle (analytics, websockets). Fall back to load.
        await page.goto(target, { waitUntil: "load", timeout: 30_000 });
      }
      await page.waitForTimeout(1200); // let entrance animations settle
      assertStayedOutside(egress.refused);
      await page.evaluate(hideOverlaysInPage);
      await page.waitForTimeout(150);

      const screenshot = await page.screenshot({ type: "png" });
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      const fullPage = await page.screenshot({
        type: "png",
        clip: { x: 0, y: 0, width: VIEWPORT.width, height: Math.min(height, FULL_PAGE_MAX_HEIGHT) },
      });
      const signals = await page.evaluate(collectSignalsInPage);
      assertStayedOutside(egress.refused);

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
  } catch (e) {
    assertStayedOutside(egress.refused); // a refused redirect explains a failed navigation better than the browser does
    throw e;
  } finally {
    await egress.close();
  }
}
