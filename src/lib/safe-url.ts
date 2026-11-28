// The server opens whatever URL a user pastes. Refuse anything that points inside the machine or network.
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { normalizeUrl } from "./extract/capture.ts";

function isPrivate(ip: string): boolean {
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase();
    return v === "::1" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:127.") || v.startsWith("::ffff:10.") || v.startsWith("::ffff:192.168.");
  }
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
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
  const host = url.hostname;
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || !host.includes(".")) throw new Error("Only public websites are allowed.");
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => []);
  if (addresses.length === 0) throw new Error(`Could not find ${host}.`);
  if (addresses.some((a) => isPrivate(a.address))) throw new Error("Only public websites are allowed.");
  return url.toString();
}
