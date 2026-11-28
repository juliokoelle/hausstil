// F13 Espresso: words in, one SVG out (drawings, textbook diagrams, charts, maps).
// OpenAI-compatible endpoint. At most 2 requests per second per key, up to 300s per request.

const BASE = "https://ls-espresso-openai-yezmxbhcwq-ew.a.run.app/v1";
const MAX_CONCURRENT = 2;
const MIN_GAP_MS = 550;

export type DrawOptions = { labels?: boolean; language?: string; photo?: boolean };
export type Drawing = { request: string; svg: string; photoPng?: Buffer; ms: number };

let active = 0;
let lastStart = 0;
const waiting: (() => void)[] = [];

async function slot(): Promise<void> {
  while (active >= MAX_CONCURRENT) await new Promise<void>((r) => waiting.push(r));
  active++;
  const wait = lastStart + MIN_GAP_MS - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastStart = Date.now();
}

function release(): void {
  active--;
  waiting.shift()?.();
}

export async function draw(request: string, opts: DrawOptions = {}): Promise<Drawing> {
  const key = process.env.F13_API_KEY;
  if (!key) throw new Error("F13_API_KEY is not set");
  await slot();
  const started = Date.now();
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch(`${BASE}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "espresso", messages: [{ role: "user", content: request }], ...opts }),
        signal: AbortSignal.timeout(300_000),
      });
      const body = (await res.json()) as {
        error?: { code: string; message: string };
        choices?: { message: { content: string } }[];
        generated_image?: { image?: { b64_json: string } };
      };
      const retryable = res.status === 429 || res.status === 502 || res.status === 504;
      if (retryable && attempt < 2) {
        const after = Number(res.headers.get("retry-after") ?? "1");
        await new Promise((r) => setTimeout(r, Math.max(1, after) * 1000));
        continue;
      }
      if (!res.ok || body.error) throw new Error(`F13 ${res.status} ${body.error?.code ?? ""}: ${body.error?.message ?? "request failed"}`);
      const svg = body.choices?.[0]?.message.content ?? "";
      if (!svg.trim().startsWith("<svg")) throw new Error("F13 returned no SVG");
      const b64 = body.generated_image?.image?.b64_json;
      return { request, svg, ...(b64 ? { photoPng: Buffer.from(b64, "base64") } : {}), ms: Date.now() - started };
    }
    throw new Error("F13: retries exhausted");
  } finally {
    release();
  }
}
