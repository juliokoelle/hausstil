// Who may do what, decided in one place. Pure, so every rule has a test.
//
// - Anyone may look at demo brands and start a build (the run route enforces its own limits).
// - A brand built by a visitor is private: it opens only with its owner's key (or the admin code).
// - Its owner may change it: corrections, mascot studio, inspector, versions, comments.
// - Everything else that writes or costs money needs the admin code.

export type BrandAccess = { private: boolean; ownerOk: boolean } | null;

export type GateInput = {
  path: string;
  method: string;
  admin: boolean; // the admin access code is present
  brand: BrandAccess; // null when the path is not about one brand
};

export type GateResult =
  | { kind: "next"; authorized: boolean }
  | { kind: "deny"; status: 401 | 404 }
  | { kind: "private-page" };

const BRAND_PATH = /^\/(?:b|api\/brands)\/([^/?#]+)/;

/** The brand a path is about: /b/<host> and /api/brands/<host>/..., or null. */
export function brandHostOf(path: string): string | null {
  const m = path.match(BRAND_PATH);
  if (!m) return null;
  try {
    return decodeURIComponent(m[1]).toLowerCase();
  } catch {
    return null;
  }
}

/** Writes anyone may send; the routes behind them check limits or a run's own token. */
// The draw studio is open on public brands; its route counts drawings per address and in flight.
// A run's own sources (adding and removing files) are its owner's, like its answers: the route checks the run's token.
const OPEN_WRITES = [/^\/api\/access$/, /^\/api\/runs$/, /^\/api\/runs\/[0-9a-f-]{36}\/answer$/, /^\/api\/runs\/[0-9a-f-]{36}\/sources$/, /^\/api\/brands\/[^/]+\/draw$/];

export function gate(input: GateInput): GateResult {
  const { path, method, admin, brand } = input;
  const writes = method !== "GET" && method !== "HEAD";
  const owner = brand?.private === true && brand.ownerOk;
  const authorized = admin || owner;

  // A private brand does not exist for anyone else: no pages, no files, no data.
  if (brand?.private && !authorized) return path.startsWith("/api/") ? { kind: "deny", status: 404 } : { kind: "private-page" };

  if (writes && !authorized && !OPEN_WRITES.some((re) => re.test(path))) return { kind: "deny", status: 401 };
  return { kind: "next", authorized };
}
