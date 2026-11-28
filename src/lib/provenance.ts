// Where every color and rule comes from: the website, a person's taste, or a correction.
// Read from the version history, so nothing extra has to be stored for older brands.
import type { Brand } from "./brand/schema.ts";

export type Origin =
  | { kind: "site" }
  | { kind: "inside" }
  | { kind: "taste"; label: string }
  | { kind: "correction"; version: string; instruction: string };

export type Origins = { colors: Record<string, Origin>; rules: Record<string, Origin> };
type Change = { version: string; instruction: string };

/** history: every stored version of this brand, oldest first. */
export function originsFor(brand: Brand, history: Brand[], changes: Change[]): Origins {
  const correction = (version: string): Origin | null => {
    const change = changes.find((c) => c.version === version);
    return change ? { kind: "correction", version, instruction: change.instruction } : null;
  };

  const colors: Record<string, Origin> = {};
  for (const color of brand.tokens.colors) {
    const hex = color.hex.toLowerCase();
    const first = history.findIndex((b) => b.tokens.colors.some((c) => c.hex.toLowerCase() === hex));
    const fromStart: Origin = color.source === "inside" ? { kind: "inside" } : { kind: "site" };
    colors[hex] = first > 0 ? correction(history[first].version) ?? fromStart : fromStart;
  }

  const rules: Record<string, Origin> = {};
  const chosen = brand.rules.filter((r) => r.source === "chosen");
  for (const rule of brand.rules) {
    if (rule.source === "corrected") {
      rules[rule.id] = correction(rule.sinceVersion) ?? { kind: "correction", version: rule.sinceVersion, instruction: "" };
    } else if (rule.source === "chosen") {
      // Match by the stored rule text; older brands without it match by order, only while no choice was replaced.
      const taste = brand.taste.find((t) => t.rule === rule.text) ?? (chosen.length === brand.taste.length ? brand.taste[chosen.indexOf(rule)] : undefined);
      rules[rule.id] = { kind: "taste", label: taste?.label ?? "taste" };
    } else {
      rules[rule.id] = { kind: "site" };
    }
  }
  return { colors, rules };
}
