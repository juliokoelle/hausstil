// One change to a brand at a time. A correction, a comment applied, a version restored and a mascot switched
// each read the brand, change it and save it as the next version; two at once would save one change on top
// of a copy that lacks the other. The lock lives on globalThis so every route sees the same one, like the
// run registry (runs.ts).
const held = ((globalThis as unknown as { __inheritBrandLocks?: Set<string> }).__inheritBrandLocks ??= new Set<string>());

export const BRAND_BUSY = "Another change to this brand is being applied. Try again in a moment.";

/** The host's lock, or null while another change holds it. Take it before reading the brand; call what it returns to let go. */
export function lockBrand(host: string): (() => void) | null {
  if (held.has(host)) return null;
  held.add(host);
  let done = false;
  // Letting go twice must not free a lock someone else has taken since.
  return () => {
    if (!done) held.delete(host);
    done = true;
  };
}
