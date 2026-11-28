// Runs inside the browser page (passed to page.evaluate). It must be fully
// self-contained: no imports, no references to outer scope.

export type Weighted = { value: string; weight: number };

export type PageSignals = {
  title: string;
  description: string | null;
  themeColor: string | null;
  ogImage: string | null;
  icons: string[];
  logoCandidates: { kind: "img" | "svg"; src?: string; alt?: string; svg?: string; width: number; height: number }[];
  cssVariables: Record<string, string>;
  colors: { background: Weighted[]; text: Weighted[]; border: Weighted[] };
  fonts: { family: Weighted[]; headings: { tag: string; family: string; size: string; weight: string; lineHeight: string; letterSpacing: string }[]; body: { family: string; size: string; lineHeight: string } | null };
  fontSizes: Weighted[];
  radii: Weighted[];
  shadows: Weighted[];
  motion: { easing: Weighted[]; duration: Weighted[] };
  buttons: { text: string; background: string; color: string; radius: string; font: string; padding: string }[];
  links: { color: string; decoration: string }[];
  headlines: string[];
  visibleText: string;
  elementCount: number;
};

// Hide cookie banners and dimming overlays without consenting to anything.
// Returns how many elements were hidden.
export function hideOverlaysInPage(): number {
  let hidden = 0;
  const vw = window.innerWidth, vh = window.innerHeight;
  const consentText = /cookie|consent|datenschutz|privacy|gdpr|tracking/i;
  const knownSelectors = "#onetrust-banner-sdk, #onetrust-consent-sdk, #CybotCookiebotDialog, #usercentrics-root, .cc-window, [id*='cookie' i], [class*='cookie' i], [id*='consent' i], [class*='consent' i]";
  const hide = (el: HTMLElement) => {
    el.style.setProperty("display", "none", "important");
    hidden++;
  };
  document.querySelectorAll<HTMLElement>(knownSelectors).forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.position === "fixed" || cs.position === "sticky" || el.id.toLowerCase().includes("onetrust") || el.id.includes("Cookiebot")) hide(el);
  });
  document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.position !== "fixed" || cs.display === "none") return;
    const r = el.getBoundingClientRect();
    const coversScreen = r.width >= vw * 0.9 && r.height >= vh * 0.9;
    const alpha = Number((cs.backgroundColor.match(/rgba\([^)]*,\s*([\d.]+)\)/) ?? [])[1] ?? 1);
    const isBackdrop = coversScreen && alpha > 0.05 && alpha < 0.95 && (el.textContent ?? "").trim().length < 20;
    const isConsentBox = consentText.test(el.textContent ?? "") && r.height < vh * 0.7;
    if (isBackdrop || isConsentBox) hide(el);
  });
  document.documentElement.style.removeProperty("overflow");
  document.body.style.removeProperty("overflow");
  return hidden;
}

export function collectSignalsInPage(): PageSignals {
  const MAX_ELEMENTS = 4000;

  const toHex = (value: string): string | null => {
    const m = value.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    const [r, g, b] = parts;
    const a = parts.length > 3 ? parts[3] : 1;
    if (a === 0 || [r, g, b].some((n) => Number.isNaN(n))) return null;
    const hex = "#" + [r, g, b].map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
    return a < 1 ? `${hex}${Math.round(a * 255).toString(16).padStart(2, "0")}` : hex;
  };

  const tally = () => {
    const map = new Map<string, number>();
    return {
      add(value: string | null | undefined, weight: number) {
        if (!value || weight <= 0) return;
        map.set(value, (map.get(value) ?? 0) + weight);
      },
      top(n: number): Weighted[] {
        const total = [...map.values()].reduce((s, v) => s + v, 0) || 1;
        return [...map.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, n)
          .map(([value, w]) => ({ value, weight: Math.round((w / total) * 1000) / 1000 }));
      },
    };
  };

  const isVisible = (el: Element, rect: DOMRect, cs: CSSStyleDeclaration) =>
    rect.width > 0 && rect.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && Number(cs.opacity) > 0.05;

  const bg = tally(), text = tally(), border = tally(), family = tally(), sizes = tally();
  const radii = tally(), shadows = tally(), easing = tally(), duration = tally();

  const all = Array.from(document.body.querySelectorAll("*")).slice(0, MAX_ELEMENTS);
  for (const el of all) {
    const rect = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (!isVisible(el, rect, cs)) continue;
    const area = Math.min(rect.width * rect.height, 1440 * 900);
    const ownText = Array.from(el.childNodes)
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent ?? "")
      .join("")
      .trim();

    bg.add(toHex(cs.backgroundColor), area);
    if (ownText) {
      text.add(toHex(cs.color), ownText.length);
      family.add(cs.fontFamily.split(",")[0].replace(/["']/g, "").trim(), ownText.length);
      sizes.add(cs.fontSize, ownText.length);
    }
    if (cs.borderTopWidth !== "0px" && cs.borderTopStyle !== "none") border.add(toHex(cs.borderTopColor), 1);
    if (cs.borderTopLeftRadius !== "0px") radii.add(cs.borderTopLeftRadius, 1);
    if (cs.boxShadow && cs.boxShadow !== "none") shadows.add(cs.boxShadow, 1);
    if (cs.transitionDuration && cs.transitionDuration !== "0s") {
      // Split on commas outside parentheses so cubic-bezier(a, b, c, d) stays whole.
      cs.transitionTimingFunction.split(/,(?![^(]*\))/).forEach((e) => easing.add(e.trim(), 1));
      cs.transitionDuration.split(",").forEach((d) => duration.add(d.trim(), 1));
    }
    if (cs.animationName && cs.animationName !== "none") {
      easing.add(cs.animationTimingFunction, 1);
      duration.add(cs.animationDuration, 1);
    }
  }

  // Design tokens declared as CSS custom properties on :root.
  const cssVariables: Record<string, string> = {};
  const rootStyle = getComputedStyle(document.documentElement);
  for (let i = 0; i < rootStyle.length && Object.keys(cssVariables).length < 300; i++) {
    const prop = rootStyle[i];
    if (prop.startsWith("--")) {
      const v = rootStyle.getPropertyValue(prop).trim();
      if (v && v.length < 200) cssVariables[prop] = v;
    }
  }

  const headings = (["h1", "h2", "h3"] as const).flatMap((tag) => {
    const el = document.querySelector(tag);
    if (!el) return [];
    const cs = getComputedStyle(el);
    return [{ tag, family: cs.fontFamily, size: cs.fontSize, weight: cs.fontWeight, lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing }];
  });

  const bodyEl = document.querySelector("main p, article p, p");
  const bodyCs = bodyEl ? getComputedStyle(bodyEl) : null;

  const shown = (el: Element) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && Number(cs.opacity) > 0.05;
  };
  // Unstyled wrappers (transparent, no padding, no border) are not real buttons.
  const styledButton = (el: Element) => {
    const cs = getComputedStyle(el);
    return toHex(cs.backgroundColor) !== null || cs.paddingLeft !== "0px" || (cs.borderTopStyle !== "none" && cs.borderTopWidth !== "0px");
  };
  const buttons = Array.from(document.querySelectorAll("button, a[class*='button' i], a[class*='btn' i], [role='button']"))
    .filter((el) => {
      const r = el.getBoundingClientRect();
      return shown(el) && styledButton(el) && r.width > 40 && r.height > 20 && (el.textContent ?? "").trim().length > 0;
    })
    .slice(0, 8)
    .map((el) => {
      const cs = getComputedStyle(el);
      return {
        text: (el.textContent ?? "").trim().slice(0, 40),
        background: toHex(cs.backgroundColor) ?? "transparent",
        color: toHex(cs.color) ?? "",
        radius: cs.borderTopLeftRadius,
        font: `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily.split(",")[0]}`,
        padding: cs.padding,
      };
    });

  const links = Array.from(document.querySelectorAll("main a, p a"))
    .filter(shown)
    .slice(0, 5)
    .map((el) => {
      const cs = getComputedStyle(el);
      return { color: toHex(cs.color) ?? "", decoration: cs.textDecorationLine };
    });

  // Logo: images or SVGs in the top-left area of the page, logo-ish names first.
  const logoish = (el: Element | null): boolean => {
    for (let e = el, depth = 0; e && depth < 3; e = e.parentElement, depth++) {
      const label = `${e.getAttribute("class") ?? ""} ${e.getAttribute("id") ?? ""} ${e.getAttribute("alt") ?? ""} ${e.getAttribute("aria-label") ?? ""} ${e.getAttribute("href") === "/" ? "home" : ""}`;
      if (/logo|brand|home/i.test(label)) return true;
    }
    return false;
  };
  // Site builders like Framer paint logos as CSS background images, so those count too.
  const bgUrl = (el: Element): string | null => {
    const m = getComputedStyle(el).backgroundImage.match(/^url\("?(.+?)"?\)$/);
    return m && /svg|png|webp/i.test(m[1].slice(0, 200)) ? m[1] : null;
  };
  const logoCandidates: PageSignals["logoCandidates"] = Array.from(document.querySelectorAll("body *"))
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ el, r }) => r.top < 160 && r.left < 480 && r.width > 16 && r.height > 8 && r.width < 400 && !el.closest("svg svg"))
    .filter(({ el }) => el instanceof HTMLImageElement || el instanceof SVGSVGElement || bgUrl(el) !== null)
    .sort((a, b) => Number(logoish(b.el)) - Number(logoish(a.el)) || a.r.top - b.r.top || a.r.left - b.r.left)
    .slice(0, 5)
    .flatMap(({ el, r }): PageSignals["logoCandidates"] => {
      const size = { width: Math.round(r.width), height: Math.round(r.height) };
      if (el instanceof HTMLImageElement) return [{ kind: "img" as const, src: el.currentSrc || el.src, alt: el.alt || undefined, ...size }];
      if (el instanceof SVGSVGElement) {
        const markup = el.outerHTML;
        return markup.length < 20_000 ? [{ kind: "svg" as const, svg: markup, ...size }] : [];
      }
      const url = bgUrl(el)!;
      if (url.startsWith("data:image/svg+xml")) {
        const svg = decodeURIComponent(url.replace(/^data:image\/svg\+xml(;utf8)?,/, ""));
        return svg.length < 20_000 ? [{ kind: "svg" as const, svg, ...size }] : [];
      }
      return [{ kind: "img" as const, src: url, ...size }];
    });

  const meta = (sel: string) => document.querySelector<HTMLMetaElement>(sel)?.content ?? null;
  const icons = Array.from(document.querySelectorAll<HTMLLinkElement>("link[rel*='icon' i]")).map((l) => l.href).slice(0, 6);
  const headlines = Array.from(document.querySelectorAll("h1, h2"))
    .map((h) => (h.textContent ?? "").trim().replace(/\s+/g, " "))
    .filter(Boolean)
    .slice(0, 12);

  return {
    title: document.title,
    description: meta("meta[name='description']"),
    themeColor: meta("meta[name='theme-color']"),
    ogImage: meta("meta[property='og:image']"),
    icons,
    logoCandidates: logoCandidates.slice(0, 5),
    cssVariables,
    colors: { background: bg.top(12), text: text.top(10), border: border.top(8) },
    fonts: {
      family: family.top(6),
      headings,
      body: bodyCs ? { family: bodyCs.fontFamily, size: bodyCs.fontSize, lineHeight: bodyCs.lineHeight } : null,
    },
    fontSizes: sizes.top(12),
    radii: radii.top(8),
    shadows: shadows.top(5),
    motion: { easing: easing.top(6), duration: duration.top(6) },
    buttons,
    links,
    headlines,
    visibleText: ((document.querySelector("main") as HTMLElement | null) ?? document.body).innerText.replace(/\n{3,}/g, "\n\n").slice(0, 8000),
    elementCount: all.length,
  };
}
