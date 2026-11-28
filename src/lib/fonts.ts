// Google Fonts links that actually load. Sites name fonts their own way ("GeistMono");
// a link that 404s breaks the page's stylesheet loading, so each one is checked once.
import type { Brand } from "./brand/schema.ts";
import { fontNameVariants, isSystemFont } from "./theme.ts";

const checked = new Map<string, Promise<string | null>>();

export async function usableFontLinks(brand: Brand): Promise<string[]> {
  const names = [...new Set(brand.tokens.typography.families.map((f) => f.name.split(",")[0].replace(/["']/g, "").trim()))].filter((n) => n && !isSystemFont(n));
  const links = await Promise.all(names.map(firstLoading));
  return links.filter((l): l is string => l !== null);
}

function firstLoading(name: string): Promise<string | null> {
  if (!checked.has(name)) {
    checked.set(name, (async () => {
      for (const variant of fontNameVariants(name)) {
        const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(variant).replace(/%20/g, "+")}:wght@400;500;600;700&display=swap`;
        const ok = await fetch(url, { signal: AbortSignal.timeout(4000) }).then((r) => r.ok, () => false);
        if (ok) return url;
      }
      return null;
    })());
  }
  return checked.get(name)!;
}
