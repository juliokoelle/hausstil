// Chrome for reading websites and rendering images: the local Chrome on a Mac,
// the system Chromium in the container (CHROME_PATH), where it runs without its own sandbox.
import type { LaunchOptions } from "playwright-core";

export function chromeOptions(): LaunchOptions {
  const path = process.env.CHROME_PATH;
  if (path) return { executablePath: path, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] };
  return { channel: "chrome", headless: true };
}
