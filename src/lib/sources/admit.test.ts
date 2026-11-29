import { test } from "node:test";
import assert from "node:assert/strict";
import { admitFile, admitUrls, cleanName, sniff } from "./admit.ts";
import { MAX_FILE_BYTES, webAddress } from "./rules.ts";
import * as rules from "./rules.ts";
import { docxOf, zipOf } from "./fixture.ts";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16]);
const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.from([1, 0, 0, 0]), Buffer.from("WEBPVP8 ")]);
const PDF = Buffer.from("%PDF-1.7\n%âãÏÓ\n");

test("a file is what its bytes say, whatever its name says", () => {
  const kind = (bytes: Buffer, name: string) => {
    const r = sniff(bytes, name);
    return "error" in r ? r.error : `${r.kind} ${r.ext} ${r.mimeType}`;
  };
  assert.equal(kind(PDF, "guide.pdf"), "pdf .pdf application/pdf");
  assert.equal(kind(PDF, "notes.txt"), "pdf .pdf application/pdf");
  assert.equal(kind(PNG, "logo.pdf"), "image .png image/png");
  assert.equal(kind(JPEG, "photo"), "image .jpg image/jpeg");
  assert.equal(kind(WEBP, "hero.webp"), "image .webp image/webp");
  assert.equal(kind(docxOf(["<w:r><w:t>Hi</w:t></w:r>"]), "brand.zip"), "docx .docx application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  assert.equal(kind(zipOf([{ name: "a.txt", data: Buffer.from("a") }]), "brand.docx"), "This zip file is not a Word document.");
  assert.equal(kind(Buffer.from("PK\u0003\u0004 cut short"), "brand.docx"), "This is not a zip file.");
  // Text has no signature: a listed extension and valid UTF-8, both.
  assert.equal(kind(Buffer.from("# Voice\nCalm, exact. Grüße"), "voice.MD"), "text .md text/markdown");
  assert.equal(kind(Buffer.from('{"primary":"#c8553d"}'), "tokens.json"), "text .json application/json");
  assert.equal(kind(Buffer.from("colors:\n  primary: red"), "tokens.yml"), "text .yml text/yaml");
  assert.equal(kind(Buffer.from([0xc3, 0x28, 0x41]), "notes.md"), "This text file is not UTF-8.");
  assert.match(kind(Buffer.from("<script>alert(1)</script>"), "page.html"), /not supported/);
  assert.match(kind(Buffer.from("MZ\u0090\u0000"), "setup.exe"), /not supported/);
  assert.match(kind(Buffer.from("<svg onload=alert(1)>"), "logo.svg"), /not supported/);
});

test("too large, empty or images over 4 MB are refused with the status to answer", () => {
  const status = (bytes: Buffer, name: string) => {
    const r = admitFile(bytes, name);
    return r.ok ? r.file.kind : `${r.status} ${r.error}`;
  };
  assert.equal(status(Buffer.alloc(0), "empty.md"), "400 This file is empty.");
  assert.equal(status(Buffer.concat([PDF, Buffer.alloc(MAX_FILE_BYTES)]), "big.pdf"), "413 Files can be at most 8 MB.");
  assert.equal(status(Buffer.concat([PDF, Buffer.alloc(MAX_FILE_BYTES - PDF.length)]), "full.pdf"), "pdf");
  assert.equal(status(Buffer.concat([PNG, Buffer.alloc(4 * 1024 * 1024)]), "huge.png"), "413 Images can be at most 4 MB.");
  assert.equal(status(Buffer.concat([PNG, Buffer.alloc(1024)]), "small.png"), "image");
  assert.match(status(Buffer.from([0xff, 0xfe, 0x00]), "x.bin"), /^415 /);
});

test("a file is shown and cited by a clean name; it is stored under an id of our own", () => {
  assert.equal(cleanName("C:\\Users\\ada\\Brand Book (final).pdf"), "Brand Book (final).pdf");
  assert.equal(cleanName("../../data/inside/acme.com/tokens.json"), "tokens.json");
  // Direction overrides would show "fdp.exe" as "exe.pdf"; controls and zero-width marks go too.
  assert.equal(cleanName("report\u202Efdp.exe"), "reportfdp.exe");
  assert.equal(cleanName("a\u0000b\u200Bc.md"), "abc.md");
  // Nothing Markdown or a prompt reads as syntax: no links, no emphasis, no headings, no new lines.
  assert.equal(cleanName("[click](javascript:alert(1)).md"), "click-(javascript-alert(1)).md");
  assert.equal(cleanName("brand_book_*v2*.md"), "brand-book-v2-.md");
  assert.equal(cleanName("line\none.txt"), "lineone.txt");
  assert.equal(cleanName("Guía de marca \u2013 Café.pdf"), "Guía de marca - Café.pdf"); // a dash in a name becomes a hyphen
  assert.equal(cleanName("...hidden.md"), "hidden.md");
  assert.equal(cleanName("////"), "file");
  assert.equal(cleanName("", ".png"), "file.png");
  const long = cleanName(`${"a".repeat(120)}.pdf`);
  assert.equal(long.length, 80);
  assert.ok(long.endsWith("a.pdf"));
});

test("pages are at most three, http or https on a public address, each marked style or content", async () => {
  const error = async (urls: unknown) => {
    const r = await admitUrls(urls);
    return r.ok ? null : r.error;
  };
  assert.deepEqual(await admitUrls(undefined), { ok: true, urls: [] });
  assert.equal(await error("https://8.8.8.8"), "Send the pages as a list.");
  assert.equal(await error(Array.from({ length: 4 }, () => ({ url: "https://8.8.8.8/", as: "style" }))), "At most 3 pages.");
  assert.equal(await error([{ url: "", as: "style" }]), "Each page needs a web address.");
  assert.equal(await error([{ url: `https://8.8.8.8/${"a".repeat(300)}`, as: "style" }]), "Each page needs a web address.");
  assert.equal(await error([{ url: "https://8.8.8.8/", as: "logo" }]), "Mark each page as style or content.");
  assert.equal(await error(["https://8.8.8.8/"]), "Each page needs a web address.");
  for (const url of ["ftp://8.8.8.8/brand.pdf", "file:///etc/passwd", "javascript:alert(1)", "data:text/html,<b>x</b>", "mailto:ada@example.com", "gopher://8.8.8.8:70/"]) {
    assert.match((await error([{ url, as: "content" }])) ?? "", /only http and https pages can be read/, url);
  }
  // Inside the machine or the network, in any spelling, and odd ports.
  for (const url of ["http://127.0.0.1/", "https://10.0.0.8/press", "http://[::1]/", "http://169.254.169.254/latest/meta-data/", "localhost", "http://0x7f.1/", "https://[::ffff:192.168.0.1]/"]) {
    assert.match((await error([{ url, as: "content" }])) ?? "", /Only public websites are allowed\./, url);
  }
  assert.match((await error([{ url: "https://8.8.8.8:8443/", as: "style" }])) ?? "", /Only standard web ports are allowed\./);
  assert.match((await error([{ url: "https://user:pw@8.8.8.8/", as: "style" }])) ?? "", /credentials/);
  // As the server will open them, the same page once; a host with its standard port is no scheme.
  assert.deepEqual(await admitUrls([{ url: " 8.8.8.8/press ", as: "content" }, { url: "https://8.8.8.8/press", as: "style" }, { url: "8.8.4.4:443/kit", as: "style" }]), {
    ok: true,
    urls: [{ url: "https://8.8.8.8/press", as: "content" }, { url: "https://8.8.4.4/kit", as: "style" }],
  });
});

test("the build page takes an address once it looks like one; the server checks it for real", () => {
  assert.equal(webAddress("acme.com/press"), "https://acme.com/press");
  assert.equal(webAddress(" http://acme.com "), "http://acme.com/");
  for (const text of ["", "acme", "acme .com", "ftp://acme.com", "javascript:alert(1)", "https://", "mailto:ada@acme.com", "https://ada:pw@acme.com"]) assert.equal(webAddress(text), null, text);
  assert.equal(webAddress("acme.com:443/kit"), "https://acme.com/kit");
});

test("the build page refuses by name and size what the server would refuse anyway, in the server's words", async () => {
  const { MAX_IMAGE_BYTES: insideImages } = await import("../inside.ts");
  assert.equal(rules.MAX_IMAGE_BYTES, insideImages);
  const mb = 1024 * 1024;
  assert.equal(rules.refusedBefore({ name: "Brand Book.PDF", size: 7 * mb }), null);
  assert.equal(rules.refusedBefore({ name: "notes", size: 10 }), rules.REFUSED.type);
  // An old Word file, a vector or an iPhone photo would only fail after a long upload.
  for (const name of ["brief.doc", "logo.svg", "IMG_0001.HEIC", "page.html"]) assert.equal(rules.refusedBefore({ name, size: 10 }), rules.REFUSED.type, name);
  assert.equal(rules.refusedBefore({ name: "guide.pdf", size: MAX_FILE_BYTES + 1 }), rules.REFUSED.size);
  assert.equal(rules.refusedBefore({ name: "hero.JPG", size: 6 * mb }), rules.REFUSED.image);
  assert.equal(rules.refusedBefore({ name: "hero.webp", size: 4 * mb }), null);
  // The server says the same.
  assert.deepEqual(admitFile(Buffer.concat([PNG, Buffer.alloc(4 * mb)]), "hero.png"), { ok: false, status: 413, error: rules.REFUSED.image });
  assert.equal((sniff(Buffer.from("x"), "brief.doc") as { error: string }).error, rules.REFUSED.type);
});
