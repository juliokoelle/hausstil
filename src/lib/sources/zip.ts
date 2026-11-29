// A small zip reader, enough to take the text out of a Word document (.docx) without a dependency. It trusts
// nothing in the file: it refuses zip64, encryption and unknown compression, stops at 1,000 entries or at 10 MB
// unpacked as the file declares it, and unpacks with a hard cap, so a file that lies about its sizes stops there.
import { inflateRawSync } from "node:zlib";

export const MAX_ENTRIES = 1000;
export const MAX_UNPACKED = 10 * 1024 * 1024;

export type ZipEntry = { name: string; method: number; flags: number; packed: number; size: number; offset: number };

/** A zip file this reader will not open; the message is meant for the person who sent it. */
export class ZipError extends Error {}

const END = 0x06054b50;
const CENTRAL = 0x02014b50;
const LOCAL = 0x04034b50;
const DAMAGED = "This zip file is damaged.";

// The end record is the last 22 bytes, or sits before a comment of at most 65,535 bytes.
function findEnd(buf: Buffer): number {
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 0xffff); i--) if (buf.readUInt32LE(i) === END) return i;
  return -1;
}

/** Every entry, from the central directory. Throws a ZipError for anything it will not read. */
export function zipEntries(buf: Buffer): ZipEntry[] {
  const end = findEnd(buf);
  if (end < 0) throw new ZipError("This is not a zip file.");
  const count = buf.readUInt16LE(end + 10);
  const size = buf.readUInt32LE(end + 12);
  const offset = buf.readUInt32LE(end + 16);
  if (buf.readUInt16LE(end + 4) !== 0 || buf.readUInt16LE(end + 6) !== 0 || buf.readUInt16LE(end + 8) !== count) throw new ZipError("Split zip files are not supported.");
  if (count === 0xffff || size === 0xffffffff || offset === 0xffffffff) throw new ZipError("This zip file is too large.");
  if (count > MAX_ENTRIES) throw new ZipError(`This file holds more than ${MAX_ENTRIES} parts.`);
  if (offset + size > end) throw new ZipError(DAMAGED);

  const entries: ZipEntry[] = [];
  let unpacked = 0;
  let p = offset;
  for (let i = 0; i < count; i++) {
    if (p + 46 > end || buf.readUInt32LE(p) !== CENTRAL) throw new ZipError(DAMAGED);
    const flags = buf.readUInt16LE(p + 8);
    const entry = { method: buf.readUInt16LE(p + 10), flags, packed: buf.readUInt32LE(p + 20), size: buf.readUInt32LE(p + 24), offset: buf.readUInt32LE(p + 42) };
    const nameEnd = p + 46 + buf.readUInt16LE(p + 28);
    if (nameEnd > end) throw new ZipError(DAMAGED);
    if (entry.packed === 0xffffffff || entry.size === 0xffffffff || entry.offset === 0xffffffff) throw new ZipError("This zip file is too large.");
    // Declared sizes count before anything is unpacked: a small file that claims to grow past the cap is refused here.
    unpacked += entry.size;
    if (unpacked > MAX_UNPACKED) throw new ZipError("This file unpacks to more than 10 MB.");
    entries.push({ name: buf.toString(flags & 0x800 ? "utf8" : "latin1", p + 46, nameEnd), ...entry });
    p = nameEnd + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return entries;
}

/** One entry's bytes, never more than it declared: an entry that lies about its size fails instead of growing. */
export function zipRead(buf: Buffer, entry: ZipEntry): Buffer {
  if (entry.flags & 1) throw new ZipError("Encrypted files are not supported.");
  const p = entry.offset;
  if (p + 30 > buf.length || buf.readUInt32LE(p) !== LOCAL) throw new ZipError(DAMAGED);
  // The local header has its own name and extra lengths; the sizes come from the central directory.
  const start = p + 30 + buf.readUInt16LE(p + 26) + buf.readUInt16LE(p + 28);
  if (start + entry.packed > buf.length) throw new ZipError(DAMAGED);
  const data = buf.subarray(start, start + entry.packed);
  if (entry.method === 0) {
    if (entry.packed !== entry.size) throw new ZipError(DAMAGED);
    return data;
  }
  if (entry.method !== 8) throw new ZipError("This compression is not supported.");
  if (entry.size === 0) return Buffer.alloc(0);
  try {
    return inflateRawSync(data, { maxOutputLength: entry.size });
  } catch {
    throw new ZipError("This zip file is damaged or larger than it says.");
  }
}

const WORD_TEXT = "word/document.xml";

/** Throws unless the zip is a Word document. Looks at the directory only; nothing is unpacked. */
export function assertDocx(buf: Buffer): void {
  if (!zipEntries(buf).some((e) => e.name === WORD_TEXT)) throw new ZipError("This zip file is not a Word document.");
}

/** A Word document's text, one paragraph per <w:p>. */
export function docxText(buf: Buffer): string {
  const entry = zipEntries(buf).find((e) => e.name === WORD_TEXT);
  if (!entry) throw new ZipError("This zip file is not a Word document.");
  return wordText(zipRead(buf, entry).toString("utf8"));
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function unescapeXml(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name: string) => {
    if (name[0] !== "#") return ENTITIES[name] ?? whole;
    const code = name[1] === "x" || name[1] === "X" ? Number.parseInt(name.slice(2), 16) : Number(name.slice(1));
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });
}

/**
 * word/document.xml as text: the runs of text (<w:t>) in order, tabs and breaks as they are, a new paragraph where a
 * <w:p> starts or ends, so a text box inside a paragraph comes out on its own. Deleted text and field codes live in
 * other elements and stay out. Attributes stop at the next '<' too: a tag that never closes would otherwise send every
 * later tag's scan to the end of the file and back, and a few KB of such tags would block the server for hours.
 */
export function wordText(xml: string): string {
  const paragraphs: string[] = [];
  let line = "";
  for (const m of xml.matchAll(/<w:t(?:\s[^<>]*)?>([^<]*)<\/w:t>|<w:(tab|br|cr)\b[^<>]*\/>|<\/?w:p(?:\s[^<>]*)?>/g)) {
    if (m[1] !== undefined) line += unescapeXml(m[1]);
    else if (m[2] === "tab") line += "\t";
    else if (m[2]) line += "\n";
    else {
      if (line.trim()) paragraphs.push(line.trim());
      line = "";
    }
  }
  if (line.trim()) paragraphs.push(line.trim());
  return paragraphs.join("\n\n");
}
