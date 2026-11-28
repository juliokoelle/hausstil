// Chrome for reading websites and rendering images: the local Chrome on a Mac,
// the system Chromium in the container (CHROME_PATH), where it runs without its own sandbox.
import type { LaunchOptions } from "playwright-core";

export function chromeOptions(proxy?: string): LaunchOptions {
  const path = process.env.CHROME_PATH;
  const options: LaunchOptions = path ? { executablePath: path, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] } : { channel: "chrome", headless: true };
  // All traffic through the proxy, loopback and link-local too: Chrome reaches those directly unless <-loopback> says otherwise.
  return proxy ? { ...options, proxy: { server: proxy, bypass: "<-loopback>" } } : options;
}
