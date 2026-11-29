// Usage: node --env-file=.env scripts/redraw.ts <host...>
// Re-plans and redraws the pictures of finished brands without a rebuild: the mascot entry stays, the pictures
// are replaced where the showroom reads them, and picture files nothing references any more are removed.
// brand.json and the version store are only read, never written.
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { VisualsIndex } from "../src/lib/repo.ts";

const root = path.join(import.meta.dirname, "..");
process.chdir(root);
const { BrandSchema } = await import("../src/lib/brand/schema.ts");
const { CompanyContextSchema } = await import("../src/lib/context/schema.ts");
const { renderVisualsIndex } = await import("../src/lib/context/render.ts");
const { planVisuals } = await import("../src/lib/visuals/plan.ts");
const { MIN_REDRAWN, drawPictures, picturesToWrite, unusedPictureFiles, withPictures } = await import("../src/lib/visuals/render.ts");
const { DATA_DIR, repoDir } = await import("../src/lib/pipeline.ts");
const { within } = await import("../src/lib/paths.ts");

const hosts = process.argv.slice(2);
if (!hosts.length) {
  console.error("Usage: node --env-file=.env scripts/redraw.ts <host...>");
  process.exit(1);
}

const readIndex = async (dir: string) => JSON.parse(await readFile(within(dir, "visuals.json"), "utf8")) as VisualsIndex;
/** The pictures of an index, without the mascot's entries, which the mascot studio may change at any time. */
const pictureEntries = (index: VisualsIndex) => JSON.stringify(index.visuals.filter((v) => v.kind !== "mascot"));
const readBrand = async (dir: string) => BrandSchema.parse(JSON.parse(await readFile(within(dir, "brand.json"), "utf8")));

async function redraw(host: string): Promise<string> {
  const dir = repoDir(host);
  // While a rebuild runs, the finished brand waits in data/previous/<host> and this folder is half written.
  const rebuilding = () => existsSync(within(DATA_DIR, "previous", host));
  if (rebuilding()) throw new Error("it is being rebuilt right now");
  const brand = await readBrand(dir);
  const company = CompanyContextSchema.parse(JSON.parse(await readFile(within(dir, "company.json"), "utf8")));
  const before = pictureEntries(await readIndex(dir)); // without visuals.json there is no mascot entry to keep
  const started = Date.now();

  const { plan } = await planVisuals(brand, company);
  const drawn = await drawPictures(plan, brand);
  // F13 took about two minutes: a rebuild or a correction may have started meanwhile.
  if (rebuilding()) throw new Error("a rebuild started while F13 drew, nothing written");
  const now = await readBrand(dir);
  const pictures = picturesToWrite(drawn, brand, now);
  // Too few drawn (F13 throttled by the running app, say): the pictures from before stay.
  if (!pictures) throw new Error(`F13 drew ${drawn.filter((v) => !v.error).length} of the ${drawn.length} pictures, fewer than ${MIN_REDRAWN}: ${drawn.filter((v) => v.error).map((v) => `${v.id} (${v.error})`).join("; ")}`);
  // Read again before any file is written: the mascot studio may have changed the mascot while F13 drew, and that stays.
  // A rebuild that started and finished meanwhile left no data/previous/<host>, but pictures of its own: those stay too.
  const current = await readIndex(dir);
  if (pictureEntries(current) !== before) throw new Error("pictures changed while F13 drew, nothing written");
  const index = withPictures(current, pictures);
  const ok = pictures.filter((v) => !v.error);

  const pics = within(dir, "brand", "visuals");
  await mkdir(within(pics, "raw"), { recursive: true });
  for (const v of ok) {
    await writeFile(within(pics, `${v.id}.svg`), v.branded);
    await writeFile(within(pics, "raw", `${v.id}.svg`), v.raw);
  }
  // The showroom reads visuals.json on every request, so it never sees a half-written file.
  await writeFile(within(dir, "visuals.json.tmp"), JSON.stringify(index, null, 2));
  await rename(within(dir, "visuals.json.tmp"), within(dir, "visuals.json"));
  await writeFile(within(dir, "brand", "visuals.md"), renderVisualsIndex(now, index.mascot, index.visuals));

  const removed: string[] = [];
  for (const sub of [pics, within(pics, "raw")]) {
    for (const f of unusedPictureFiles(await readdir(sub), index)) {
      await rm(within(sub, f));
      removed.push(path.relative(pics, within(sub, f)));
    }
  }

  const lines = pictures.map((v) => `  ${v.kind.padEnd(12)}${v.id.padEnd(40)}${v.error ? `not drawn: ${v.error}` : `"${v.title}"${v.checkScore === null ? "" : `, brand check ${v.checkScore}/100`}, ${(v.ms / 1000).toFixed(1)} s`}`);
  return [
    `${host}: ${ok.length} of ${drawn.length} pictures drawn in ${Math.round((Date.now() - started) / 1000)} s${now.version === brand.version ? "" : `, painted in v${now.version}`}`,
    ...lines,
    `  removed: ${removed.length ? removed.join(", ") : "nothing"}`,
  ].join("\n");
}

// One host after another: F13 takes two requests at a time per key, and the running app shares that key.
let failed = 0;
for (const host of hosts) {
  try {
    console.log(await redraw(host));
  } catch (e) {
    failed++;
    console.log(`${host}: not redrawn, ${(e as Error).message}`);
  }
}
process.exitCode = failed ? 1 : 0;
