// The server opens whatever URL a user pastes, and the capture browser follows whatever a site links to.
// Refuse anything that points inside the machine or network, by name and by every address it resolves to.
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/** The host is inside the machine or network. */
export class InternalAddressError extends Error {
  constructor() {
    super("Only public websites are allowed.");
  }
}

export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const parsed = new URL(withScheme);
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(`Unsupported protocol: ${parsed.protocol}`);
  }
  return parsed.toString();
}

function v4(ip: string): number {
  return ip.split(".").reduce((n, octet) => n * 256 + Number(octet), 0);
}

// IPv4 blocks that never hold a public website: this network, private, carrier-grade NAT, loopback,
// link-local (cloud metadata), protocol assignments, documentation, 6to4 relay, benchmarking, multicast, reserved.
const INTERNAL_V4 = ["0.0.0.0/8", "10.0.0.0/8", "100.64.0.0/10", "127.0.0.0/8", "169.254.0.0/16", "172.16.0.0/12", "192.0.0.0/24", "192.0.2.0/24", "192.88.99.0/24", "192.168.0.0/16", "198.18.0.0/15", "198.51.100.0/24", "203.0.113.0/24", "224.0.0.0/4", "240.0.0.0/4"].map((block) => {
  const [base, bits] = block.split("/");
  return { base: v4(base), shift: 32 - Number(bits) };
});

function isPublicV4(n: number): boolean {
  return !INTERNAL_V4.some(({ base, shift }) => n >>> shift === base >>> shift);
}

// The eight 16-bit groups of a valid IPv6 address. A zone (%en0) is dropped, a dotted IPv4 tail becomes two groups.
function v6(ip: string): number[] {
  let text = ip.toLowerCase().replace(/%.*$/, "");
  const tail = /\d+\.\d+\.\d+\.\d+$/.exec(text);
  if (tail) {
    const n = v4(tail[0]);
    text = `${text.slice(0, tail.index)}${(n >>> 16).toString(16)}:${(n & 0xffff).toString(16)}`;
  }
  const [head, rest] = text.split("::");
  const groups = (part: string | undefined) => (part ? part.split(":").map((g) => parseInt(g, 16)) : []);
  const left = groups(head);
  const right = groups(rest);
  return [...left, ...Array<number>(8 - left.length - right.length).fill(0), ...right];
}

function isPublicV6(g: number[]): boolean {
  const zeros = (from: number, to: number) => g.slice(from, to).every((x) => x === 0);
  const inner = g[6] * 0x10000 + g[7];
  // IPv4-mapped (::ffff:0:0/96) and NAT64 (64:ff9b::/96) addresses lead to the IPv4 address inside them.
  if (zeros(0, 5) && g[5] === 0xffff) return isPublicV4(inner);
  if (g[0] === 0x64 && g[1] === 0xff9b && zeros(2, 6)) return isPublicV4(inner);
  // Everything else must be global unicast (2000::/3): that leaves out loopback, unique-local, link-local
  // and multicast. Inside it, IETF special use and Teredo (2001::/23), documentation (2001:db8::/32,
  // 3fff::/20) and 6to4 (2002::/16) are not public either.
  if (g[0] >> 13 !== 1) return false;
  if (g[0] === 0x2001 && (g[1] < 0x200 || g[1] === 0xdb8)) return false;
  return g[0] !== 0x2002 && !(g[0] === 0x3fff && g[1] < 0x1000);
}

/** True only for addresses on the public internet: never loopback, private, link-local, carrier-grade NAT, unique-local or special use. */
export function isPublicAddress(ip: string): boolean {
  const family = isIP(ip);
  if (family === 4) return isPublicV4(v4(ip));
  return family === 6 && isPublicV6(v6(ip));
}

// Names that lead inside: the machine itself, the local network, cloud and container internals.
function isInternalName(name: string): boolean {
  const host = name.replace(/\.$/, "");
  return host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") || !host.includes(".");
}

/**
 * Resolve a host once and return its addresses, if every one is public. A socket that connects to exactly
 * these cannot be turned inward by a second, different DNS answer (rebinding).
 */
export async function publicAddresses(host: string): Promise<string[]> {
  const name = host.toLowerCase().replace(/^\[(.*)\]$/, "$1"); // URLs keep IPv6 addresses in brackets
  if (!isIP(name) && isInternalName(name)) throw new InternalAddressError();
  const addresses = isIP(name) ? [name] : (await lookup(name, { all: true }).catch(() => [])).map((a) => a.address);
  if (addresses.length === 0) throw new Error(`Could not find ${host}.`);
  if (!addresses.every(isPublicAddress)) throw new InternalAddressError();
  return addresses;
}

export async function assertPublicUrl(input: string): Promise<string> {
  let url: URL;
  try {
    url = new URL(normalizeUrl(input));
  } catch {
    throw new Error("That is not a valid web address.");
  }
  if (url.username || url.password) throw new Error("Addresses with credentials are not allowed.");
  if (url.port && url.port !== "443" && url.port !== "80") throw new Error("Only standard web ports are allowed.");
  await publicAddresses(url.hostname);
  return url.toString();
}
