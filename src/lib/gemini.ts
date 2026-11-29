// Minimal Gemini REST client: text and images in, JSON or text out. No SDK, fewer dependencies.

export type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

export type GeminiResult = {
  text: string;
  model: string;
  ms: number;
  tokens: { input: number; output: number; thinking: number };
};

const API = "https://generativelanguage.googleapis.com/v1beta/models";

export async function generate(opts: {
  model: string;
  system?: string;
  parts: Part[];
  json?: boolean;
  temperature?: number;
  timeoutMs?: number;
  /** A cap on the answer, for calls whose input a stranger sends (a long PDF would otherwise be written out in full). */
  maxOutputTokens?: number;
}): Promise<GeminiResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  const started = Date.now();
  const res = await fetch(`${API}/${opts.model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      ...(opts.system ? { systemInstruction: { parts: [{ text: opts.system }] } } : {}),
      contents: [{ role: "user", parts: opts.parts }],
      generationConfig: {
        temperature: opts.temperature ?? 0.4,
        ...(opts.json ? { responseMimeType: "application/json" } : {}),
        ...(opts.maxOutputTokens ? { maxOutputTokens: opts.maxOutputTokens } : {}),
      },
    }),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 180_000),
  });
  const body = (await res.json()) as {
    error?: { message: string };
    candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
    usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
  };
  if (!res.ok || body.error) throw new Error(`Gemini ${opts.model}: ${body.error?.message ?? `HTTP ${res.status}`}`);
  const candidate = body.candidates?.[0];
  const text = (candidate?.content?.parts ?? []).filter((p) => !p.thought && p.text).map((p) => p.text).join("");
  if (!text) throw new Error(`Gemini ${opts.model}: empty answer (${candidate?.finishReason ?? "no candidate"})`);
  return {
    text,
    model: opts.model,
    ms: Date.now() - started,
    tokens: {
      input: body.usageMetadata?.promptTokenCount ?? 0,
      output: body.usageMetadata?.candidatesTokenCount ?? 0,
      thinking: body.usageMetadata?.thoughtsTokenCount ?? 0,
    },
  };
}

export function imagePart(png: Buffer, mimeType = "image/png"): Part {
  return { inlineData: { mimeType, data: png.toString("base64") } };
}

/** Parse JSON from a model answer, tolerating a code fence around it. */
export function parseJson(text: string): unknown {
  const trimmed = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  return JSON.parse(trimmed);
}

/** One image from a Gemini image model. Parts may include images to edit. */
export async function generateImage(opts: { model: string; parts: Part[]; timeoutMs?: number }): Promise<{ data: Buffer; mimeType: string; ms: number }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  const started = Date.now();
  const res = await fetch(`${API}/${opts.model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: opts.parts }],
      generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "1:1" } },
    }),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 120_000),
  });
  const body = (await res.json()) as {
    error?: { message: string };
    candidates?: { content?: { parts?: { inlineData?: { mimeType: string; data: string } }[] }; finishReason?: string }[];
  };
  if (!res.ok || body.error) throw new Error(`Gemini ${opts.model}: ${body.error?.message ?? `HTTP ${res.status}`}`);
  const image = body.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
  if (!image) throw new Error(`Gemini ${opts.model}: no image (${body.candidates?.[0]?.finishReason ?? "no candidate"})`);
  return { data: Buffer.from(image.data, "base64"), mimeType: image.mimeType, ms: Date.now() - started };
}
