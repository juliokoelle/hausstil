// The browser side of a public build: the url a visitor arrives with, and the private link they keep.
// The server keeps only the hash of a showroom's key, so the link with the key lives in this browser.
// Storage can be switched off, blocked or full: every access is guarded, and a copy stays in memory
// until the page reloads, so the run page still shows the link after storing it failed.

const memory = new Map<string, string>();

/** Keep the link under these keys. Never throws: the build has started, and nothing may stop the way to its page. */
export function rememberLink(keys: string[], link: string): void {
  for (const key of keys) {
    memory.set(key, link);
    try {
      localStorage.setItem(key, link);
    } catch {
      // Storage is off, blocked or full; the copy in memory still reaches the run page.
    }
  }
}

/** The link kept under this key, or null. Never throws, so a browser that blocks storage never crashes the page. */
export function recallLink(key: string): string | null {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return stored;
  } catch {
    // Storage is off or blocked; fall back to memory.
  }
  return memory.get(key) ?? null;
}

/** What the page shows of a private link: where it leads, never the key. */
export function maskLink(link: string): string {
  return link.replace(/^https?:\/\//, "").replace(/([?&#]key=)[^&#]*/g, "$1••••");
}

/** The url the start page was sent with (/start?url=), as typed on the front page; "" when there is none. */
export function startUrl(param: unknown): string {
  if (typeof param !== "string") return "";
  const url = param.trim();
  // The run route refuses longer urls, so a longer one is not worth asking for a name.
  return url.length <= 300 ? url : "";
}
