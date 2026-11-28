// Private showrooms. A brand built by a visitor belongs to them: their name and email, and the hash of a
// random key. The key itself is shown once, in their link, and kept in their browser's cookie; the server keeps
// only its hash, so the owner file opens nothing by itself.
// Owners live in data/owners/, outside the brand folder, so rebuilding a brand never loses them.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { validHost, within } from "./paths.ts";

export type Owner = { host: string; keyHash: string; firstName: string; lastName: string; email: string; createdAt: string };
export type Person = { firstName: string; lastName: string; email: string };

const ownersDir = () => path.join(process.cwd(), "data", "owners");

export const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");

/** One cookie per brand, named by a hash of the host: no two hosts share one, and a key for one showroom never opens another. */
export const ownerCookie = (host: string) => `inherit_k_${sha256(host).slice(0, 32)}`;

export async function readOwner(host: string): Promise<Owner | null> {
  if (!validHost(host)) return null;
  return readFile(within(ownersDir(), `${host}.json`), "utf8").then((t) => JSON.parse(t) as Owner, () => null);
}

/** Make a brand private to this person. Returns the key for their link; it is not stored. */
export async function createOwner(host: string, person: Person): Promise<{ owner: Owner; key: string }> {
  if (!validHost(host)) throw new Error("Not a valid host.");
  const key = randomBytes(24).toString("base64url");
  const owner: Owner = { host, keyHash: sha256(key), ...person, createdAt: new Date().toISOString() };
  await mkdir(ownersDir(), { recursive: true });
  await writeFile(within(ownersDir(), `${host}.json`), JSON.stringify(owner, null, 2), { mode: 0o600 });
  return { owner, key };
}

/** Undo createOwner when the build it was made for did not start. */
export async function removeOwner(host: string): Promise<void> {
  if (validHost(host)) await rm(within(ownersDir(), `${host}.json`), { force: true });
}

/** Does this key (from the owner's cookie or link) open the showroom? The stored hash itself is no key. */
export function keyMatches(owner: Owner, key: string | null | undefined): boolean {
  if (!key) return false;
  const given = createHash("sha256").update(key).digest();
  const stored = Buffer.from(owner.keyHash, "hex");
  return given.length === stored.length && timingSafeEqual(given, stored);
}

const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9.-]{1,180}\.[a-z]{2,24}$/i;

/** Name and email as typed in the pop-up, or the reason they cannot be used. */
export function parsePerson(body: { firstName?: unknown; lastName?: unknown; email?: unknown }): Person | { error: string } {
  const clean = (v: unknown) => (typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, "").trim() : "");
  const firstName = clean(body.firstName).slice(0, 60);
  const lastName = clean(body.lastName).slice(0, 60);
  const email = clean(body.email).toLowerCase().slice(0, 200);
  if (!firstName || !lastName) return { error: "Please give your first and last name." };
  if (!EMAIL.test(email)) return { error: "Please give a valid email address." };
  return { firstName, lastName, email };
}
