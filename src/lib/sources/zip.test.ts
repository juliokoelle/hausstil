import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_ENTRIES, MAX_UNPACKED, ZipError, assertDocx, docxText, wordText, zipEntries, zipRead } from "./zip.ts";
import { docxOf, zipOf } from "./fixture.ts";

test("a Word document comes out as its paragraphs, runs joined, entities and tabs as they are", () => {
  const doc = docxOf([
    '<w:r><w:t>Brand</w:t></w:r><w:r><w:t xml:space="preserve"> voice</w:t></w:r>',
    "<w:r><w:t>Calm &amp; exact, never &quot;loud&quot;</w:t><w:tab/><w:t>&#8211;&#x2014;</w:t></w:r>",
    "", // an empty paragraph leaves no gap
    '<w:r><w:t>Line one</w:t><w:br/><w:t>line two</w:t></w:r><w:del><w:r><w:delText>gone</w:delText></w:r></w:del>',
  ]);
  assertDocx(doc);
  assert.equal(docxText(doc), "Brand voice\n\nCalm & exact, never \"loud\"\t\u2013\u2014\n\nLine one\nline two");
  // A paragraph in a text box inside another paragraph comes out as its own; paragraph properties are no paragraph.
  assert.equal(wordText('<w:p w:rsidR="1"><w:pPr/><w:r><w:t>Outer</w:t><w:txbxContent><w:p><w:r><w:t>Inner</w:t></w:r></w:p></w:txbxContent></w:r></w:p><w:p/>'), "Outer\n\nInner");
});

test("tags that never close are read in one pass, not one pass per tag", () => {
  // Each of these took about nine seconds with the event loop blocked before; 10 MB of them would take hours.
  for (const tag of ["<w:t ", "<w:p ", "<w:tab "]) {
    const doc = zipOf([{ name: "word/document.xml", data: Buffer.from(tag.repeat(48_000)) }]);
    assert.ok(doc.length < 5_000, `packed to ${doc.length} bytes`);
    const t = performance.now();
    assert.equal(docxText(doc), "");
    assert.ok(performance.now() - t < 1_000, `${tag.trim()} took ${Math.round(performance.now() - t)} ms`);
  }
});

test("a zip that is not a Word document, or no zip at all, is refused with a reason", () => {
  const notes = zipOf([{ name: "notes/readme.md", data: Buffer.from("# Notes") }]);
  assert.throws(() => assertDocx(notes), { message: "This zip file is not a Word document." });
  assert.throws(() => docxText(notes), ZipError);
  assert.throws(() => zipEntries(Buffer.from("PK\u0003\u0004 but nothing else")), { message: "This is not a zip file." });
  assert.throws(() => zipEntries(Buffer.alloc(0)), ZipError);
  // A directory that points past the end of the file.
  const cut = docxOf(["<w:r><w:t>Hi</w:t></w:r>"]);
  cut.writeUInt32LE(cut.length, cut.length - 6);
  assert.throws(() => zipEntries(cut), { message: "This zip file is damaged." });
});

test("a zip bomb is refused before anything is unpacked: by its declared size and by its number of parts", () => {
  // 11 MB of zeros pack into a few kilobytes.
  const bomb = zipOf([{ name: "word/document.xml", data: Buffer.alloc(MAX_UNPACKED + 1024 * 1024) }]);
  assert.ok(bomb.length < 50_000, `packed to ${bomb.length} bytes`);
  assert.throws(() => zipEntries(bomb), { message: "This file unpacks to more than 10 MB." });
  assert.throws(() => assertDocx(bomb), ZipError);
  // Many small parts that add up past the cap count together.
  const parts = zipOf(Array.from({ length: 11 }, (_, i) => ({ name: `word/media/${i}.bin`, data: Buffer.alloc(1024 * 1024) })));
  assert.throws(() => zipEntries(parts), { message: "This file unpacks to more than 10 MB." });
  const many = zipOf(Array.from({ length: MAX_ENTRIES + 1 }, (_, i) => ({ name: `x/${i}`, data: Buffer.from("a"), stored: true })));
  assert.throws(() => zipEntries(many), { message: `This file holds more than ${MAX_ENTRIES} parts.` });
  // Just under both caps is fine.
  assert.equal(zipEntries(zipOf(Array.from({ length: 10 }, (_, i) => ({ name: `word/media/${i}.bin`, data: Buffer.alloc(1024 * 1024) })))).length, 10);
});

test("an entry that lies about its size stops at the size it declared", () => {
  const xml = Buffer.from(`<w:p><w:r><w:t>${"x".repeat(5000)}</w:t></w:r></w:p>`);
  const liar = zipOf([{ name: "word/document.xml", data: xml, size: 100 }]);
  const [entry] = zipEntries(liar);
  assert.equal(entry.size, 100);
  assert.throws(() => zipRead(liar, entry), { message: "This zip file is damaged or larger than it says." });
  // Stored entries must be exactly as long as they say, encrypted ones are not read at all.
  const stored = zipOf([{ name: "word/document.xml", data: xml, stored: true, size: 10 }]);
  assert.throws(() => zipRead(stored, zipEntries(stored)[0]), { message: "This zip file is damaged." });
  assert.throws(() => zipRead(liar, { ...entry, flags: 1 }), { message: "Encrypted files are not supported." });
  assert.throws(() => zipRead(liar, { ...entry, method: 12 }), { message: "This compression is not supported." });
});
