import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createOwner, keyMatches, ownerCookie, parsePerson, readOwner, removeOwner, sha256 } from "./owners.ts";

test("a person needs a first name, a last name and a valid email", () => {
  assert.deepEqual(parsePerson({ firstName: " Ada ", lastName: "Lovelace", email: "Ada@Example.com" }), { firstName: "Ada", lastName: "Lovelace", email: "ada@example.com" });
  assert.ok("error" in parsePerson({ firstName: "Ada", lastName: "", email: "ada@example.com" }));
  assert.ok("error" in parsePerson({ firstName: "Ada", lastName: "L", email: "not-an-email" }));
  assert.ok("error" in parsePerson({ firstName: "Ada", lastName: "L", email: "a@b" }));
  assert.equal((parsePerson({ firstName: "<b>Ada</b>", lastName: "L", email: "a@b.co" }) as { firstName: string }).firstName, "bAda/b");
});

test("the key opens its own brand, and only its hash is stored", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "inherit-owner-"));
  const cwd = process.cwd();
  process.chdir(root);
  try {
    const { owner, key } = await createOwner("acme.com", { firstName: "Ada", lastName: "L", email: "a@b.co" });
    assert.equal(owner.keyHash, sha256(key));
    assert.ok(!JSON.stringify(await readOwner("acme.com")).includes(key));
    assert.equal(keyMatches(owner, key), true);
    assert.equal(keyMatches(owner, owner.keyHash), false); // what the owner file holds is no key
    assert.equal(keyMatches(owner, "guess"), false);
    assert.equal(keyMatches(owner, ""), false);
    assert.equal(keyMatches(owner, undefined), false);
    assert.equal((await stat(path.join(root, "data", "owners", "acme.com.json"))).mode & 0o777, 0o600);
    assert.equal(await readOwner("../etc/passwd"), null);
    await removeOwner("acme.com");
    assert.equal(await readOwner("acme.com"), null);
  } finally {
    process.chdir(cwd);
  }
});

test("each brand has its own cookie", () => {
  assert.match(ownerCookie("acme.com"), /^inherit_k_[0-9a-f]{32}$/);
  assert.equal(ownerCookie("acme.com"), ownerCookie("acme.com"));
  assert.notEqual(ownerCookie("acme.com"), ownerCookie("acme.co"));
  assert.notEqual(ownerCookie("a-b.com"), ownerCookie("a.b.com")); // hosts that differ only in "-" and "." no longer share one
});
