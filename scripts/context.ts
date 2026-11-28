// Usage: node --env-file=.env scripts/context.ts <url> [--fresh] [--no-visuals] [--brand-model=x] [--context-model=y]
// The same pipeline the web interface runs, with the events printed.
import { runPipeline } from "../src/lib/pipeline.ts";

const args = process.argv.slice(2);
const option = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const url = args.find((a) => !a.startsWith("--"));
if (!url) {
  console.error("Usage: node --env-file=.env scripts/context.ts <url> [--fresh] [--no-visuals]");
  process.exit(1);
}

const s = (ms?: number) => (ms === undefined ? "" : ` ${(ms / 1000).toFixed(1)}s`);
await runPipeline(
  url,
  (e) => {
    if (e.type === "stage" && e.status === "done") console.log(`${e.stage}:${s(e.ms)}`);
    else if (e.type === "read") console.log(`  ${e.pages.length} pages, ${e.outside.length} outside sources`);
    else if (e.type === "brand") console.log(`  ${e.name}: ${e.colors.map((c) => c.hex).join(" ")} | ${e.fonts.join(", ")} | ${e.rules} rules`);
    else if (e.type === "company") console.log(`  ${e.whatTheyDo}`);
    else if (e.type === "plan") console.log(`  mascot options ${e.mascots.join(", ")}, ${e.pictures.length} pictures`);
    else if (e.type === "answered") console.log(`  mascot: option ${e.optionId}${e.auto ? " (no one asked on the command line)" : ""}`);
    else if (e.type === "visual") console.log(`  drew ${e.title}${e.error ? ` FAILED: ${e.error}` : e.checkScore !== null ? `, brand check ${e.checkScore}/100` : ""}`);
    else if (e.type === "done") console.log(`done: ${e.host} v${e.version} in${s(e.ms)}`);
  },
  {
    fresh: args.includes("--fresh"),
    visuals: !args.includes("--no-visuals"),
    brandModel: option("brand-model"),
    contextModel: option("context-model"),
  },
);
