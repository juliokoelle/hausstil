// Tavily: read the company's own pages and what others write about it.

export type Page = { url: string; text: string };
export type Mention = { title: string; url: string; snippet: string };

const API = "https://api.tavily.com";
const MAX_CHARS_PER_PAGE = 6000;

async function call<T>(endpoint: string, body: unknown): Promise<T> {
  const key = process.env.TAVILY_API_KEY;
  if (!key) throw new Error("TAVILY_API_KEY is not set");
  const res = await fetch(`${API}/${endpoint}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) throw new Error(`Tavily ${endpoint} failed: HTTP ${res.status}`);
  return (await res.json()) as T;
}

/** Crawl the site's most telling pages: home, about, product, pricing, customers, blog. */
export async function crawlSite(url: string, limit = 15): Promise<Page[]> {
  const host = new URL(url).hostname.replace(/^www\./, "");
  const crawl = async (focused: boolean) => {
    const data = await call<{ results: { url: string; raw_content: string | null }[] }>("crawl", {
      url,
      max_depth: 2,
      limit,
      allow_external: false,
      exclude_paths: ["/imprint.*", "/impressum.*", "/privacy.*", "/datenschutz.*", "/legal.*", "/terms.*", "/cookie.*"],
      ...(focused ? { instructions: "Pages that describe the company, its product, pricing, about, customers and its voice in blog posts" } : {}),
      extract_depth: "basic",
    });
    return data.results
      .filter((r) => sameSite(r.url, host)) // never follow links to partner or customer sites
      .filter((r) => r.raw_content && r.raw_content.trim().length > 200)
      .map((r) => ({ url: r.url, text: r.raw_content!.slice(0, MAX_CHARS_PER_PAGE) }));
  };
  // A focused crawl reads the telling pages of big sites, but can come back empty on small ones.
  const focused = await crawl(true);
  return focused.length >= 3 ? focused : crawl(false);
}

/** The text of one page a person named as a source, or null when Tavily could not read it. */
export async function extractPage(url: string): Promise<string | null> {
  const data = await call<{ results: { url: string; raw_content: string | null }[] }>("extract", { urls: [url], extract_depth: "basic" });
  return data.results[0]?.raw_content?.trim() || null;
}

function sameSite(url: string, host: string): boolean {
  try {
    const h = new URL(url).hostname.replace(/^www\./, "");
    return h === host || h.endsWith(`.${host}`);
  } catch {
    return false;
  }
}

/** A search-safe company name: "{Tech: Europe}" -> "Tech Europe". */
export function cleanName(name: string): string {
  return name.replace(/[{}[\]()<>:|·"]/g, " ").replace(/\s+/g, " ").trim();
}

/** The outside view: press and funding, competitors, customer voices. Deduplicated, own domain excluded. */
export async function searchOutside(companyName: string, domain: string): Promise<Mention[]> {
  const name = cleanName(companyName);
  const queries = [`"${name}" ${domain}`, `"${name}" funding OR launch OR founders`, `"${name}" competitors OR alternatives OR reviews`];
  const batches = await Promise.all(
    queries.map((q) =>
      call<{ results: { title: string; url: string; content: string }[] }>("search", {
        query: q,
        max_results: 5,
        exclude_domains: [domain],
        search_depth: "advanced",
      }).catch(() => ({ results: [] })),
    ),
  );
  const seen = new Set<string>();
  const needle = name.toLowerCase();
  const root = domain.split(".")[0].toLowerCase();
  return batches
    .flatMap((b) => b.results)
    .filter((r) => (seen.has(r.url) ? false : (seen.add(r.url), true)))
    // Keep only results that are actually about this company.
    .filter((r) => {
      const hay = `${r.title} ${r.content}`.toLowerCase();
      return hay.includes(needle) || hay.includes(domain.toLowerCase()) || (root.length > 4 && hay.includes(root));
    })
    .map((r) => ({ title: r.title, url: r.url, snippet: r.content.slice(0, 900) }));
}

/** How the outside world describes the company, excluding its own domain. */
export async function searchMentions(companyName: string, domain: string, max = 5): Promise<Mention[]> {
  const data = await call<{ results: { title: string; url: string; content: string }[] }>("search", {
    query: `${companyName} company`,
    max_results: max,
    exclude_domains: [domain],
    search_depth: "basic",
  });
  return data.results.map((r) => ({ title: r.title, url: r.url, snippet: r.content.slice(0, 500) }));
}
