import { test } from "node:test";
import assert from "node:assert/strict";
import { InternalAddressError, assertPublicUrl, isPublicAddress, publicAddresses } from "./safe-url.ts";

test("public IPv4 addresses pass, the ones next to internal blocks too", () => {
  for (const ip of ["8.8.8.8", "1.1.1.1", "93.184.216.34", "9.255.255.255", "11.0.0.1", "100.63.255.255", "100.128.0.1", "126.255.255.255", "128.0.0.1", "169.253.255.255", "169.255.0.1", "172.15.255.255", "172.32.0.1", "192.167.255.255", "192.169.0.1", "198.17.255.255", "198.20.0.1", "223.255.255.255"]) {
    assert.equal(isPublicAddress(ip), true, ip);
  }
});

test("internal IPv4 addresses are refused", () => {
  for (const ip of ["0.0.0.0", "0.1.2.3", "10.0.0.1", "10.255.255.255", "100.64.0.1", "100.127.255.254", "127.0.0.1", "127.255.255.255", "169.254.169.254", "172.16.0.1", "172.17.0.1", "172.31.255.255", "192.0.0.8", "192.0.2.1", "192.88.99.1", "192.168.1.1", "198.18.0.1", "198.19.255.255", "198.51.100.7", "203.0.113.9", "224.0.0.251", "239.255.255.250", "240.0.0.1", "255.255.255.255"]) {
    assert.equal(isPublicAddress(ip), false, ip);
  }
});

test("public IPv6 addresses pass, also when they carry a public IPv4 address", () => {
  for (const ip of ["2606:4700:4700::1111", "2001:4860:4860::8888", "2a00:1450:4001:82a::200e", "2001:200::1", "3fff:1000::1", "::ffff:8.8.8.8", "::ffff:808:808", "64:ff9b::808:808", "2606:4700:10:0:0:0:6814:179a"]) {
    assert.equal(isPublicAddress(ip), true, ip);
  }
});

test("internal IPv6 addresses are refused: loopback, unique-local, link-local and IPv4 inside them", () => {
  for (const ip of [
    "::", "::1", "0:0:0:0:0:0:0:1", "0000:0000:0000:0000:0000:0000:0000:0001", // unspecified, loopback
    "::ffff:127.0.0.1", "::ffff:7f00:1", "::ffff:169.254.169.254", "::ffff:a9fe:a9fe", "::ffff:172.17.0.1", "::ffff:100.64.0.1", "::ffff:10.0.0.1", "::ffff:192.168.0.1", "0:0:0:0:0:ffff:7f00:1", // IPv4-mapped
    "64:ff9b::a9fe:a9fe", "64:ff9b::127.0.0.1", "64:ff9b:1::1", // NAT64
    "::127.0.0.1", "::ffff:0:7f00:1", // IPv4-compatible and IPv4-translated
    "fc00::1", "fd12:3456:789a::1", // unique-local
    "fe80::1", "fe90::1", "febf:ffff::1", "fe80::1%en0", "fec0::1", // link-local, site-local
    "ff02::1", "100::1", // multicast, discard
    "2001::1", "2001:1ff::1", "2001:db8::1", "2002:a9fe:a9fe::1", "3fff::1", // Teredo and special use, documentation, 6to4
  ]) {
    assert.equal(isPublicAddress(ip), false, ip);
  }
});

test("only IP addresses are addresses", () => {
  for (const text of ["", "localhost", "example.com", "127.0.0.1.nip.io", "[::1]", "1.2.3"]) assert.equal(isPublicAddress(text), false, text);
});

test("internal names and addresses are refused without asking DNS", async () => {
  for (const host of ["localhost", "LOCALHOST", "localhost.", "app.localhost", "printer.local", "metadata.google.internal", "coolify", "127.0.0.1", "169.254.169.254", "[::1]", "[::ffff:7f00:1]", "[fe80::1]"]) {
    await assert.rejects(publicAddresses(host), InternalAddressError, host);
  }
});

test("a public address resolves to itself", async () => {
  assert.deepEqual(await publicAddresses("8.8.8.8"), ["8.8.8.8"]);
  assert.deepEqual(await publicAddresses("[2606:4700:4700::1111]"), ["2606:4700:4700::1111"]);
});

test("pasted URLs that point inside are refused, in every spelling", async () => {
  for (const url of ["http://127.0.0.1", "http://2130706433/", "http://0x7f.1/", "http://127.1:80/", "http://0.0.0.0", "https://[::1]/", "https://[::ffff:169.254.169.254]/", "http://[::ffff:172.17.0.1]/", "http://169.254.169.254/latest/meta-data/", "localhost", "coolify"]) {
    await assert.rejects(assertPublicUrl(url), { message: "Only public websites are allowed." }, url);
  }
  await assert.rejects(assertPublicUrl("https://user:pw@8.8.8.8"), { message: "Addresses with credentials are not allowed." });
  await assert.rejects(assertPublicUrl("https://8.8.8.8:8080"), { message: "Only standard web ports are allowed." });
  assert.equal(await assertPublicUrl("8.8.8.8"), "https://8.8.8.8/");
});
