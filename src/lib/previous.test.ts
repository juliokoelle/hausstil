import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { dropPrevious, restorePrevious, setAside } from "./previous.ts";

const host = "example.com";

async function inTemp(fn: (root: string) => Promise<void>) {
  const root = await mkdtemp(path.join(tmpdir(), "inherit-prev-"));
  const cwd = process.cwd();
  process.chdir(root);
  try {
    await fn(root);
  } finally {
    process.chdir(cwd);
  }
}

async function finishedBrand(root: string, marker: string) {
  const dir = path.join(root, "data", "context", host);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, "brand.json"), JSON.stringify({ marker }));
}

test("a failed rebuild brings the finished brand back", async () => {
  await inTemp(async (root) => {
    await finishedBrand(root, "old");
    await setAside(host);
    assert.equal(existsSync(path.join(root, "data", "context", host)), false);
    await mkdir(path.join(root, "data", "context", host), { recursive: true });
    await writeFile(path.join(root, "data", "context", host, "screenshot.png"), "half");
    assert.equal(await restorePrevious(host), true);
    const back = JSON.parse(await readFile(path.join(root, "data", "context", host, "brand.json"), "utf8"));
    assert.equal(back.marker, "old");
    assert.equal(existsSync(path.join(root, "data", "context", host, "screenshot.png")), false);
  });
});

test("a finished rebuild keeps the new brand and drops the old copy", async () => {
  await inTemp(async (root) => {
    await finishedBrand(root, "old");
    await setAside(host);
    await finishedBrand(root, "new");
    await dropPrevious(host);
    assert.equal(await restorePrevious(host), false);
    const kept = JSON.parse(await readFile(path.join(root, "data", "context", host, "brand.json"), "utf8"));
    assert.equal(kept.marker, "new");
    assert.equal(existsSync(path.join(root, "data", "previous", host)), false);
  });
});

test("an unfinished folder is simply removed before a run", async () => {
  await inTemp(async (root) => {
    const dir = path.join(root, "data", "context", host);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, "screenshot.png"), "half");
    await setAside(host);
    assert.equal(existsSync(dir), false);
    assert.equal(existsSync(path.join(root, "data", "previous", host)), false);
  });
});
