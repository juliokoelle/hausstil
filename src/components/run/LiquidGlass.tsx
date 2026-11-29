"use client";
// Something to play with while the brand builds: a glass shape over big type, refracting it with thin
// chromatic edges. Click or tap changes the shape, dragging moves it, arrow keys nudge it. WebGL without
// any library; the still CSS glass underneath is what shows first, without WebGL and with reduced motion.
import { useEffect, useRef, useState } from "react";
import { HOME, SHAPES, clampCenter, glassSize, reach } from "./glass-layout.ts";
import { measureTone } from "./figure-tone.ts";
import type { Tone } from "./figure-tone.ts";

export type Poster = {
  /** The big word: the company's name once known, before that inherit. */
  word: string;
  /** Colors the backdrop takes on. */
  aura: string[];
  /** The mascot, once the brand is ready: it drops in under the glass. */
  figure: string | null;
};

const VERT = "attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}";

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uTex0;
uniform sampler2D uTex1;
uniform sampler2D uFig;
uniform float uMix;
uniform vec2 uRes;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uAngle;
uniform float uShapeA;
uniform float uShapeB;
uniform float uMorph;
uniform float uPrism;
uniform vec3 uLight;
uniform vec2 uPointer;
uniform vec2 uTilt;
uniform float uDark;
uniform vec4 uFigRect;
uniform float uFigA;
uniform vec4 uHalo;
uniform float uSweep;
uniform vec3 uSweepA;
uniform vec3 uSweepB;
uniform vec3 uSweepC;

// The poster behind the glass, with the ready sweep and the mascot on it once they come.
vec3 backdrop(vec2 px) {
  vec2 uv = clamp(px / uRes, vec2(0.001), vec2(0.999));
  vec3 c = mix(texture2D(uTex0, uv).rgb, texture2D(uTex1, uv).rgb, uMix);
  if (uSweep >= 0.0) {
    float x = (uv.x + (1.0 - uv.y) * 0.5) / 1.5;
    float band = exp(-pow((x - (uSweep * 1.5 - 0.25)) * 4.5, 2.0));
    vec3 tint = mix(mix(uSweepA, uSweepB, smoothstep(0.0, 0.55, uv.y)), uSweepC, smoothstep(0.45, 1.0, uv.y));
    c = uDark > 0.5 ? c + tint * band * 0.6 : mix(c, tint, band * 0.4);
  }
  if (uFigA > 0.001) {
    vec2 mid = uFigRect.xy + uFigRect.zw * 0.5;
    vec2 hd = (px - mid) / (uFigRect.zw * vec2(0.72, 0.62));
    c = mix(c, uHalo.rgb, uHalo.a * uFigA * exp(-dot(hd, hd) * 1.4));
    vec2 f = (px - uFigRect.xy) / uFigRect.zw;
    if (f.x > 0.0 && f.x < 1.0 && f.y > 0.0 && f.y < 1.0) {
      vec4 t = texture2D(uFig, f);
      c = mix(c, t.rgb, t.a * uFigA);
    }
  }
  return c;
}

float sdTriangle(vec2 p, float r) {
  const float k = 1.7320508;
  p.x = abs(p.x) - r;
  p.y = p.y + r / k;
  if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
  p.x -= clamp(p.x, -2.0 * r, 0.0);
  return -length(p) * sign(p.y);
}

float ndot(vec2 a, vec2 b) { return a.x * b.x - a.y * b.y; }
float sdRhombus(vec2 p, vec2 b) {
  p = abs(p);
  float h = clamp(ndot(b - 2.0 * p, b) / dot(b, b), -1.0, 1.0);
  float d = length(p - 0.5 * b * vec2(1.0 - h, 1.0 + h));
  return d * sign(p.x * b.y + p.y * b.x - b.x * b.y);
}

// The outline alone, as a distance in px: for the shadow, which follows it smoothly.
float sdShape(float id, vec2 q, float R) {
  if (id < 0.5) return length(q) - R;
  if (id < 1.5) return sdTriangle(q, R * uPrism) - R * 0.07;
  return sdRhombus(q, vec2(R * 0.92, R * 1.24)) - R * 0.05;
}

// Signed distance in px, the outward normal of the facet, the surface's normal in 3D (for the light),
// how far the surface tilts (what is seen through it shifts by that much) and a thin line where facets meet.
float shape(float id, vec2 q, float R, out vec2 nrm, out vec3 n3, out vec2 tilt, out float line) {
  if (id < 0.5) {
    float r = length(q);
    float u = clamp(r / R, 0.0, 1.0);
    nrm = r > 0.001 ? q / r : vec2(0.0, 1.0);
    // a dome: flat in the middle, steep toward the rim
    n3 = normalize(vec3(nrm * u * 0.95, sqrt(max(1.0 - u * u * 0.9, 0.0)) + 0.08));
    tilt = nrm * (1.05 * u + 0.35 * pow(u, 5.0));
    line = 0.0;
    return r - R;
  }
  if (id < 1.5) {
    float sd = sdTriangle(q, R * uPrism) - R * 0.07;
    vec2 n0 = vec2(0.0, -1.0);
    vec2 n1 = vec2(0.8660254, 0.5);
    vec2 n2 = vec2(-0.8660254, 0.5);
    float d0 = dot(q, n0);
    float d1 = dot(q, n1);
    float d2 = dot(q, n2);
    float best = d0;
    float second = -1e6;
    vec2 n = n0;
    if (d1 > best) { second = best; best = d1; n = n1; } else { second = max(second, d1); }
    if (d2 > best) { second = best; best = d2; n = n2; } else { second = max(second, d2); }
    nrm = n;
    n3 = normalize(vec3(n * 0.62, 1.0));
    tilt = n * 0.75;
    line = 1.0 - smoothstep(0.0, 1.6, (best - second) / 1.7320508);
    return sd;
  }
  vec2 b = vec2(R * 0.92, R * 1.24);
  float sd = sdRhombus(q, b) - R * 0.05;
  vec2 f = normalize(vec2(b.y, b.x));
  vec2 n = vec2(q.x >= 0.0 ? f.x : -f.x, q.y >= 0.0 ? f.y : -f.y);
  float table = sdRhombus(q, b * 0.42);
  float inTable = 1.0 - smoothstep(-1.0, 1.0, table);
  nrm = n;
  n3 = normalize(mix(vec3(n * 0.8, 1.0), vec3(q / R * 0.35, 1.0), inTable));
  tilt = mix(n * 0.85, q / R * 0.9, inTable);
  float axis = min(abs(q.x), abs(q.y));
  line = max(1.0 - smoothstep(0.0, 1.6, abs(table)), (1.0 - smoothstep(0.0, 1.6, axis)) * step(0.0, table));
  return sd;
}

vec2 toGlass(vec2 v, float c, float s) { return vec2(c * v.x + s * v.y, -s * v.x + c * v.y); }
vec2 toScreen(vec2 v, float c, float s) { return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = frag - uCenter;
  float R = uRadius;
  float c = cos(uAngle);
  float s = sin(uAngle);

  // The glass leans toward the pointer: seen in perspective, its near side comes closer and grows a little.
  float th = length(uTilt);
  vec2 pt = p;
  if (th > 0.0005) {
    vec2 d = uTilt / th;
    float a = dot(p, d);
    float F = R * 3.2;
    float k = F / (F * cos(th) + a * sin(th));
    pt = d * (a * k) + (p - a * d) * (k * cos(th));
  }
  vec2 q = toGlass(pt, c, s);

  vec2 nA; vec3 mA; vec2 tA; float lA;
  float sd = shape(uShapeA, q, R, nA, mA, tA, lA);
  vec2 nrm = nA; vec3 n3 = mA; vec2 tilt = tA; float line = lA;
  if (uMorph > 0.001) {
    vec2 nB; vec3 mB; vec2 tB; float lB;
    float sdB = shape(uShapeB, q, R, nB, mB, tB, lB);
    sd = mix(sd, sdB, uMorph);
    nrm = normalize(mix(nA, nB, uMorph) + vec2(0.0001));
    n3 = normalize(mix(mA, mB, uMorph));
    tilt = mix(tA, tB, uMorph);
    line = mix(lA, lB, uMorph);
  }
  // back from the glass's own rotation to the screen, then turned by the lean
  nrm = toScreen(nrm, c, s);
  tilt = toScreen(tilt, c, s);
  n3 = vec3(toScreen(n3.xy, c, s), n3.z);
  n3 = normalize(n3 + vec3(uTilt * n3.z, -dot(n3.xy, uTilt)));

  // The shadow is the outline itself a little lower, so it follows every corner smoothly.
  vec2 qs = toGlass(p + vec2(0.0, R * 0.09), c, s);
  float sds = sdShape(uShapeA, qs, R);
  if (uMorph > 0.001) sds = mix(sds, sdShape(uShapeB, qs, R), uMorph);
  vec3 bg = backdrop(frag);
  bg *= 1.0 - exp(-max(sds, 0.0) / (R * 0.2)) * mix(0.14, 0.28, uDark);
  bg += exp(-max(sd, 0.0) / (R * 0.06)) * 0.035 * uDark;

  vec3 col = bg;
  if (sd < 1.0) {
    float depth = max(-sd, 0.0);
    float e = 1.0 - clamp(depth / max(R * 0.09, 5.0), 0.0, 1.0);
    // No extra push at the rim: the type compresses smoothly toward the edge and never folds over.
    vec2 shift = tilt * 0.3 * R + uTilt * R * 0.35;
    // Thin color edges, only in a narrow band along the rim; half as strong on a light stage. Where the lens
    // squeezes the type toward its rim the split is squeezed with it, so it stays a hairline on screen.
    float lens = (uShapeA < 0.5 ? 1.0 - uMorph : 0.0) + (uShapeB < 0.5 ? uMorph : 0.0);
    float squeeze = mix(1.0, max(0.685 - 0.525 * pow(clamp(length(q) / R, 0.0, 1.0), 4.0), 0.12), lens);
    float band = 1.0 - smoothstep(0.0, R * 0.18, depth);
    vec2 split = nrm * R * 0.007 * band * mix(0.5, 1.0, uDark) * squeeze;
    vec3 g;
    g.r = backdrop(frag - shift - split).r;
    g.g = backdrop(frag - shift).g;
    g.b = backdrop(frag - shift + split).b;
    // Each facet turns toward the light or away from it.
    g *= mix(0.92, 0.96, uDark) + 0.12 * dot(n3, uLight);
    g = mix(g, vec3(1.0), mix(0.06, 0.03, uDark));
    // A darker band just inside the edge, where the glass is thick.
    float thick = smoothstep(R * 0.018, R * 0.042, depth) * (1.0 - smoothstep(R * 0.065, R * 0.13, depth));
    g *= 1.0 - thick * mix(0.08, 0.16, uDark);
    // The rim catches the light, most on the side of the pointer.
    float rim = e * e * e * e;
    vec2 lxy = normalize(uLight.xy + vec2(0.0001));
    g += rim * (0.05 + 0.34 * max(dot(nrm, uPointer), 0.0) + 0.16 * max(dot(nrm, lxy), 0.0));
    // One bright highlight where the surface mirrors the light: a soft oval on the lens, a flash on a facet.
    vec3 H = normalize(uLight + vec3(0.0, 0.0, 1.0));
    float nh = max(dot(n3, H), 0.0);
    g += (pow(nh, mix(44.0, 90.0, lens)) * mix(0.26, 0.6, lens)) * mix(0.8, 1.0, uDark) * (1.0 - e * 0.6);
    g += line * (1.0 - e) * mix(0.4, 0.3, uDark) * (0.75 + 0.5 * max(dot(n3, uLight), 0.0));
    float outline = 1.0 - smoothstep(0.0, 1.4, abs(sd + 0.9));
    g = mix(g, mix(vec3(0.1), vec3(1.0), uDark), outline * mix(0.32, 0.5, uDark));
    col = mix(bg, g, clamp(0.5 - sd, 0.0, 1.0));
  }
  float grain = fract(sin(dot(frag, vec2(12.9898, 78.233))) * 43758.5453);
  gl_FragColor = vec4(col + (grain - 0.5) * 0.016, 1.0);
}`;

type Theme = { bg: string; ink: string; dark: boolean; font: string };

function rgba(hex: string, a: number): string {
  const n = Number.parseInt(hex.slice(1, 7), 16);
  if (!/^#[0-9a-f]{6}/i.test(hex) || Number.isNaN(n)) return `rgba(127,127,140,${a})`;
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
function rgb(hex: string): [number, number, number] {
  const n = /^#[0-9a-f]{6}/i.test(hex) ? Number.parseInt(hex.slice(1, 7), 16) : 0x6a3cf5;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** The backdrop: the brand's colors as a soft aura and its name big. Nothing small, which the glass would smudge. */
function paint(ctx: CanvasRenderingContext2D, w: number, h: number, p: Poster, t: Theme) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, w, h);
  const spots = [[0.16, 0.2, 0.7], [0.9, 0.3, 0.62], [0.5, 0.98, 0.7]];
  ctx.globalCompositeOperation = t.dark ? "screen" : "multiply";
  p.aura.slice(0, 3).forEach((color, i) => {
    const [x, y, r] = spots[i];
    const g = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * Math.max(w, h));
    g.addColorStop(0, rgba(color, t.dark ? 0.5 : 0.26));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  ctx.globalCompositeOperation = "source-over";

  const spacing = (size: number, em: number) => {
    if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${Math.round(size * em)}px`;
  };
  let size = h * 0.32;
  ctx.font = `700 ${size}px ${t.font}`;
  spacing(size, -0.045);
  const width = ctx.measureText(p.word).width;
  if (width > w * 0.86) {
    size *= (w * 0.86) / width;
    ctx.font = `700 ${size}px ${t.font}`;
    spacing(size, -0.045);
  }
  ctx.fillStyle = t.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(p.word, w / 2, h * 0.5 + size * 0.36);
}

type Engine = {
  repaint(): void;
  next(): number;
  nudge(dx: number, dy: number): void;
  down(x: number, y: number): void;
  move(x: number, y: number, pressed: boolean): void;
  up(): boolean;
  leave(): void;
  celebrate(colors: string[]): number;
  setFigure(img: HTMLImageElement | null, drop: boolean): void;
  destroy(): void;
};

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) return s;
  gl.deleteShader(s);
  return null;
}

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
/** Lands with a small bounce. */
const easeBack = (k: number) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
/** Without pointer, keys or wheel for this long, the glass comes to rest and stops drawing. */
const IDLE_MS = 15_000;
const CELEBRATE_MORPH_MS = 820;

function createEngine(canvas: HTMLCanvasElement, box: HTMLElement, read: () => Poster, onLost: () => void): Engine | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  // Whatever was made before a failure is deleted again, and the context let go, so nothing stays on the GPU.
  const shaders: WebGLShader[] = [];
  const textures: WebGLTexture[] = [];
  let program: WebGLProgram | null = null;
  let buffer: WebGLBuffer | null = null;
  const free = () => {
    for (const t of textures) gl.deleteTexture(t);
    if (buffer) gl.deleteBuffer(buffer);
    if (program) gl.deleteProgram(program);
    for (const s of shaders) gl.deleteShader(s);
  };
  const fail = () => {
    free();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  };

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (vs) shaders.push(vs);
  if (fs) shaders.push(fs);
  program = gl.createProgram();
  if (!vs || !fs || !program) return fail();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return fail();
  gl.useProgram(program);

  buffer = gl.createBuffer();
  if (!buffer) return fail();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  const prog = program;
  const u = (name: string) => gl.getUniformLocation(prog, name);
  const U = {
    tex0: u("uTex0"), tex1: u("uTex1"), fig: u("uFig"), mix: u("uMix"), res: u("uRes"), center: u("uCenter"), radius: u("uRadius"), angle: u("uAngle"),
    shapeA: u("uShapeA"), shapeB: u("uShapeB"), morph: u("uMorph"), prism: u("uPrism"), light: u("uLight"), pointer: u("uPointer"), tilt: u("uTilt"),
    dark: u("uDark"), figRect: u("uFigRect"), figA: u("uFigA"), halo: u("uHalo"), sweep: u("uSweep"), sweepA: u("uSweepA"), sweepB: u("uSweepB"), sweepC: u("uSweepC"),
  };
  for (let i = 0; i < 3; i++) {
    const tex = gl.createTexture();
    if (!tex) return fail();
    textures.push(tex);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  const [poster0, poster1, figTex] = textures;
  const posters = [poster0, poster1];
  // The mascot's texture starts empty and clear.
  gl.bindTexture(gl.TEXTURE_2D, figTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  // Canvases in memory, not on the GPU: uploading them as textures then needs no read back.
  const sheet = document.createElement("canvas");
  const ctx = sheet.getContext("2d", { willReadFrequently: true });
  const figSheet = document.createElement("canvas");
  const figCtx = figSheet.getContext("2d", { willReadFrequently: true });
  if (!ctx || !figCtx) return fail();

  const st = {
    w: 0, h: 0, dpr: 0, r: 1, prism: 1.18,
    t: 0, last: 0, lastDraw: -1e9, lastInput: performance.now(), settle: 1,
    home: { ...HOME }, pos: { x: -1, y: -1 }, vel: { x: 0, y: 0 },
    pointer: null as null | { x: number; y: number }, inside: false,
    press: null as null | { x: number; y: number; grab: { x: number; y: number } | null }, dragging: false, dragged: false,
    shapeA: 0, shapeB: 0, morphT0: -1, morph: 0, squish: 0, spin: 0, angle: 0, nextAt: -1,
    light: [-0.42, -0.5, 0.76], tilt: { x: 0, y: 0 },
    current: 0, mixT0: -1, mix: 1, painted: false,
    sweepT0: -1, sweep: -1, sweepColors: [rgb("#3a2bd8"), rgb("#7c4dff"), rgb("#ff4a2e")],
    fig: null as null | { aspect: number; tone: Tone | null; at: { x: number; y: number }; t0: number; k: number },
  };

  const theme = (): Theme => {
    const css = getComputedStyle(box);
    const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
    return { bg: v("--rv-stage-bg", "#0c0c0e"), ink: v("--rv-stage-ink", "#f5f5f6"), dark: v("--rv-stage-dark", "1") === "1", font: css.fontFamily || "system-ui, sans-serif" };
  };
  let dark = true;
  let dead = false;
  let raf = 0;
  let onScreen = true;

  const extent = () => {
    const e = (shape: number) => reach(shape, st.prism) * st.r;
    if (st.morphT0 >= 0) return Math.max(e(st.shapeA), e(st.shapeB));
    if (st.nextAt >= 0) return Math.max(e(st.shapeA), e((st.shapeB + 1) % SHAPES.length));
    return e(st.shapeA);
  };

  const repaint = () => {
    if (dead) return;
    const t = theme();
    dark = t.dark;
    sheet.width = canvas.width;
    sheet.height = canvas.height;
    paint(ctx, sheet.width, sheet.height, read(), t);
    const next = st.painted ? 1 - st.current : st.current;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, posters[next]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sheet);
    if (!st.painted) {
      // the first paint fills both, so the first crossfade has something to start from
      gl.bindTexture(gl.TEXTURE_2D, posters[1 - next]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sheet);
      st.painted = true;
      st.mix = 1;
    } else {
      st.mixT0 = performance.now();
      st.mix = 0;
    }
    st.current = next;
    wake();
  };

  const figRect = () => {
    const f = st.fig;
    if (!f) return null;
    let fh = st.r * 1.1;
    let fw = fh * f.aspect;
    if (fw > st.r * 1.5) {
      fw = st.r * 1.5;
      fh = fw / f.aspect;
    }
    const y = -fh + (f.at.y + fh) * easeBack(f.k);
    return { x: f.at.x - fw / 2, y: y - fh / 2, w: fw, h: fh, a: Math.min(1, f.k * 4) };
  };

  const draw = () => {
    if (dead) return;
    const d = st.dpr;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, posters[1 - st.current]);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, posters[st.current]);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, figTex);
    gl.uniform1i(U.tex0, 0);
    gl.uniform1i(U.tex1, 1);
    gl.uniform1i(U.fig, 2);
    gl.uniform1f(U.mix, st.mix);
    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform2f(U.center, st.pos.x * d, (st.h - st.pos.y) * d);
    gl.uniform1f(U.radius, st.r * (1 + 0.012 * Math.sin(st.t * 1.1)) * (1 - 0.08 * st.squish) * d);
    gl.uniform1f(U.angle, st.angle);
    gl.uniform1f(U.shapeA, st.shapeA);
    gl.uniform1f(U.shapeB, st.shapeB);
    gl.uniform1f(U.morph, st.morph);
    gl.uniform1f(U.prism, st.prism);
    // The page's y runs down, the shader's up.
    gl.uniform3f(U.light, st.light[0], -st.light[1], st.light[2]);
    const toward = st.pointer ? { x: st.pointer.x - st.pos.x, y: st.pointer.y - st.pos.y } : { x: 0, y: 0 };
    const n = Math.hypot(toward.x, toward.y) || 1;
    gl.uniform2f(U.pointer, st.pointer ? toward.x / n : 0, st.pointer ? -toward.y / n : 0);
    gl.uniform2f(U.tilt, st.tilt.x, -st.tilt.y);
    gl.uniform1f(U.dark, dark ? 1 : 0);
    const f = figRect();
    if (f && st.fig) {
      gl.uniform4f(U.figRect, f.x * d, (st.h - (f.y + f.h)) * d, f.w * d, f.h * d);
      gl.uniform1f(U.figA, f.a);
      const tone = st.fig.tone;
      // As on the website: a dark figure is lifted on a dark stage, a light one deepened on a light stage.
      if (dark && tone === "dark") gl.uniform4f(U.halo, 0.92, 0.92, 0.98, 0.3);
      else if (!dark && tone === "light") gl.uniform4f(U.halo, 0.09, 0.09, 0.16, 0.3);
      else gl.uniform4f(U.halo, 0, 0, 0, 0);
    } else {
      gl.uniform4f(U.figRect, 0, 0, 1, 1);
      gl.uniform1f(U.figA, 0);
      gl.uniform4f(U.halo, 0, 0, 0, 0);
    }
    gl.uniform1f(U.sweep, st.sweep);
    gl.uniform3fv(U.sweepA, st.sweepColors[0]);
    gl.uniform3fv(U.sweepB, st.sweepColors[1]);
    gl.uniform3fv(U.sweepC, st.sweepColors[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const resize = () => {
    if (dead) return;
    const rect = box.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    // Cheap on purpose: at most 1.5 device pixels per CSS pixel and about two million pixels in all.
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (w * h * dpr * dpr > 2e6) dpr = Math.sqrt(2e6 / (w * h));
    if (w === st.w && h === st.h && dpr === st.dpr) return;
    const first = st.pos.x < 0;
    st.w = w;
    st.h = h;
    st.dpr = dpr;
    ({ r: st.r, prism: st.prism } = glassSize(w, h));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    st.pos = first ? clampCenter(st.home.x * w, st.home.y * h, w, h, extent()) : clampCenter(st.pos.x, st.pos.y, w, h, extent());
    if (st.fig) st.fig.at = clampCenter(st.home.x * w, st.home.y * h, w, h, st.r);
    st.painted = false;
    repaint();
    // Setting the size cleared the canvas: draw now, not on the next frame, so it never shows empty.
    draw();
    st.lastDraw = performance.now();
  };

  const advance = (now: number) => {
    if (st.morphT0 >= 0) st.shapeA = st.shapeB;
    st.shapeB = (st.shapeB + 1) % SHAPES.length;
    st.morphT0 = now;
    st.morph = 0;
    st.squish = 1;
  };

  const busy = () =>
    st.dragging || st.morphT0 >= 0 || st.mixT0 >= 0 || st.sweepT0 >= 0 || st.nextAt >= 0 || (st.fig !== null && st.fig.t0 >= 0) || st.spin > 0.02 || st.squish > 0.02;

  const step = (dt: number, now: number, active: boolean) => {
    // The drift, the turning and the breathing go on only while someone is around.
    if (active) st.t += dt;
    st.spin *= Math.exp(-dt * 1.6);
    st.squish *= Math.exp(-dt * 5);
    st.angle += dt * ((active ? 0.12 : 0) + st.spin);
    if (st.nextAt >= 0 && now >= st.nextAt) {
      st.nextAt = -1;
      advance(now);
      st.spin = 2.2;
    }
    if (st.morphT0 >= 0) {
      const k = Math.min(1, (now - st.morphT0) / 720);
      st.morph = ease(k);
      if (k >= 1) {
        st.shapeA = st.shapeB;
        st.morph = 0;
        st.morphT0 = -1;
      }
    }
    if (st.mixT0 >= 0) {
      st.mix = Math.min(1, (now - st.mixT0) / 650);
      if (st.mix >= 1) st.mixT0 = -1;
    }
    if (st.sweepT0 >= 0) {
      st.sweep = (now - st.sweepT0) / 1400;
      if (st.sweep >= 1) {
        st.sweepT0 = -1;
        st.sweep = -1;
      }
    }
    if (st.fig && st.fig.t0 >= 0) {
      st.fig.k = Math.min(1, (now - st.fig.t0) / 760);
      if (st.fig.k >= 1) st.fig.t0 = -1;
    }

    let goal: { x: number; y: number };
    if (st.dragging && st.pointer) {
      const grab = st.press?.grab;
      goal = grab ? { x: st.pointer.x + grab.x, y: st.pointer.y + grab.y } : st.pointer;
    } else {
      goal = { x: st.home.x * st.w + Math.sin(st.t * 0.31) * 0.03 * st.w, y: st.home.y * st.h + Math.cos(st.t * 0.23) * 0.035 * st.h };
    }
    // Whatever pushes it, the whole glass stays on the stage and below the chips.
    goal = clampCenter(goal.x, goal.y, st.w, st.h, extent());
    const k = 1 - Math.exp(-dt * (st.dragging ? 16 : 2.5));
    const x = st.pos.x + (goal.x - st.pos.x) * k;
    const y = st.pos.y + (goal.y - st.pos.y) * k;
    if (dt > 0) st.vel = { x: (x - st.pos.x) / dt, y: (y - st.pos.y) / dt };
    st.pos = { x, y };

    // The light circles slowly and leans toward the pointer.
    const a = st.t * 0.3;
    let lx = Math.cos(a) * 0.5 - 0.15;
    let ly = Math.sin(a) * 0.35 - 0.42;
    const ptr = st.pointer && st.inside ? { x: st.pointer.x - st.pos.x, y: st.pointer.y - st.pos.y } : null;
    const dist = ptr ? Math.hypot(ptr.x, ptr.y) || 1 : 1;
    if (ptr) {
      lx = lx * 0.4 + (ptr.x / dist) * 0.6;
      ly = ly * 0.4 + (ptr.y / dist) * 0.6;
    }
    // Low enough that the flat parts do not mirror it all the time; the facets catch it in turn.
    const ln = Math.hypot(lx, ly, 0.55);
    const goalLight = [lx / ln, ly / ln, 0.55 / ln];
    const kl = 1 - Math.exp(-dt * 5);
    // A slow wobble at rest; a lean toward the pointer, or into the drag.
    let tx = Math.cos(st.t * 0.5) * 0.03;
    let ty = Math.sin(st.t * 0.37) * 0.03;
    const speed = Math.hypot(st.vel.x, st.vel.y);
    if (st.dragging && speed > 1) {
      const lean = Math.min(0.17, speed / 3500);
      tx = (st.vel.x / speed) * lean;
      ty = (st.vel.y / speed) * lean;
    } else if (ptr) {
      const lean = 0.14 * Math.min(1, dist / (st.r * 1.6));
      tx = (ptr.x / dist) * lean;
      ty = (ptr.y / dist) * lean;
    }
    const kt = 1 - Math.exp(-dt * 6);
    let moved = Math.abs(goal.x - st.pos.x) + Math.abs(goal.y - st.pos.y);
    for (let i = 0; i < 3; i++) {
      moved += Math.abs(goalLight[i] - st.light[i]) * 100;
      st.light[i] += (goalLight[i] - st.light[i]) * kl;
    }
    moved += (Math.abs(tx - st.tilt.x) + Math.abs(ty - st.tilt.y)) * 100;
    st.tilt = { x: st.tilt.x + (tx - st.tilt.x) * kt, y: st.tilt.y + (ty - st.tilt.y) * kt };
    st.settle = moved;
  };

  // Runs only while the canvas is on screen and the tab is visible, and only as fast as needed.
  const loop = (now: number) => {
    raf = 0;
    if (dead) return;
    const active = st.inside || now - st.lastInput < IDLE_MS;
    const dt = Math.min(0.05, Math.max(0, (now - st.last) / 1000));
    st.last = now;
    step(dt, now, active);
    const moving = busy();
    // Sixty frames a second while something moves on purpose, thirty for the slow drift.
    if (now - st.lastDraw >= (moving || st.inside ? 15 : 31)) {
      draw();
      st.lastDraw = now;
    }
    if (!active && !moving && st.settle < 0.05) {
      // At rest: the last frame stays until someone comes back.
      draw();
      st.lastDraw = now;
      return;
    }
    if (onScreen && document.visibilityState === "visible") raf = requestAnimationFrame(loop);
  };
  function wake() {
    if (dead || raf || !onScreen || document.visibilityState !== "visible") return;
    st.last = performance.now();
    raf = requestAnimationFrame(loop);
  }
  const poke = () => {
    st.lastInput = performance.now();
    wake();
  };
  const io = new IntersectionObserver((entries) => {
    onScreen = entries.some((e) => e.isIntersecting);
    wake();
  });
  io.observe(canvas);
  const ro = new ResizeObserver(() => resize());
  ro.observe(box);
  // The person's own doing only: the page's own scrolling to a new step does not count.
  const presence = ["pointermove", "pointerdown", "keydown", "focusin", "wheel", "visibilitychange"] as const;
  for (const name of presence) (name === "visibilitychange" ? document : window).addEventListener(name, poke, { passive: true });
  const lost = (e: Event) => {
    e.preventDefault();
    dead = true;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);
  resize();

  let destroyed = false;
  return {
    repaint,
    next() {
      const now = performance.now();
      // A tap during the ready moment is its change of shape.
      st.nextAt = -1;
      advance(now);
      wake();
      return st.shapeB;
    },
    nudge(dx, dy) {
      st.home = { x: Math.min(0.95, Math.max(0.05, st.home.x + dx)), y: Math.min(0.95, Math.max(0.05, st.home.y + dy)) };
      const c = clampCenter(st.home.x * st.w, st.home.y * st.h, st.w, st.h, extent());
      st.home = { x: c.x / st.w, y: c.y / st.h };
      poke();
    },
    down(x, y) {
      const onGlass = Math.hypot(x - st.pos.x, y - st.pos.y) < extent() * 1.1;
      st.press = { x, y, grab: onGlass ? { x: st.pos.x - x, y: st.pos.y - y } : null };
      st.pointer = { x, y };
      st.inside = true;
      st.dragged = false;
      poke();
    },
    move(x, y, pressed) {
      st.pointer = { x, y };
      st.inside = true;
      if (pressed && st.press && !st.dragging && Math.hypot(x - st.press.x, y - st.press.y) > 6) {
        st.dragging = true;
        st.dragged = true;
      }
      poke();
    },
    up() {
      if (st.dragging) {
        const c = clampCenter(st.pos.x, st.pos.y, st.w, st.h, extent());
        st.home = { x: c.x / st.w, y: c.y / st.h };
      }
      st.dragging = false;
      st.press = null;
      const dragged = st.dragged;
      st.dragged = false;
      return dragged;
    },
    leave() {
      st.pointer = null;
      st.inside = false;
    },
    celebrate(colors) {
      const now = performance.now();
      st.sweepT0 = now;
      st.sweep = 0;
      // Only colors with color in them sweep; a brand of greys and one accent sweeps in its accent.
      const chroma = (c: [number, number, number]) => Math.max(...c) - Math.min(...c);
      const vivid = colors.map(rgb).filter((c) => chroma(c) > 0.16);
      if (vivid.length) st.sweepColors = [0, 1, 2].map((i) => vivid[i % vivid.length]);
      // The brand's colors pass through first; the glass turns once the mascot has landed under it.
      st.nextAt = now + CELEBRATE_MORPH_MS;
      wake();
      return (st.shapeB + 1) % SHAPES.length;
    },
    setFigure(img, drop) {
      if (dead) return;
      if (!img) {
        st.fig = null;
        wake();
        return;
      }
      const nw = img.naturalWidth || 512;
      const nh = img.naturalHeight || 512;
      const scale = Math.min(1, 512 / Math.max(nw, nh));
      figSheet.width = Math.max(1, Math.round(nw * scale));
      figSheet.height = Math.max(1, Math.round(nh * scale));
      figCtx.clearRect(0, 0, figSheet.width, figSheet.height);
      figCtx.drawImage(img, 0, 0, figSheet.width, figSheet.height);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, figTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, figSheet);
      const t0 = drop ? performance.now() + 120 : -1;
      st.fig = { aspect: figSheet.width / figSheet.height, tone: measureTone(figSheet), at: clampCenter(st.home.x * st.w, st.home.y * st.h, st.w, st.h, st.r), t0, k: drop ? 0 : 1 };
      // The glass turns once the mascot has landed under it.
      if (drop && st.nextAt >= 0) st.nextAt = Math.max(st.nextAt, t0 + 700);
      wake();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      io.disconnect();
      ro.disconnect();
      for (const name of presence) (name === "visibilitychange" ? document : window).removeEventListener(name, poke);
      canvas.removeEventListener("webglcontextlost", lost);
      if (!dead) free();
      dead = true;
      // A canvas that stays (the effect runs again, or motion comes back) keeps its context for the next engine.
      if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

type Layout = { r: number; prism: number; x: number; y: number };

/** The still glass's outline on the stage, in px, as the shader draws it at rest. */
function clipFor(shape: number, l: Layout): string {
  const { r, x, y } = l;
  if (shape === 1) {
    const c = l.prism * 1.1547 * r;
    return `polygon(${x}px ${y - c}px, ${x + c * 0.866}px ${y + c * 0.5}px, ${x - c * 0.866}px ${y + c * 0.5}px)`;
  }
  if (shape === 2) return `polygon(${x}px ${y - 1.24 * r}px, ${x + 0.92 * r}px ${y}px, ${x}px ${y + 1.24 * r}px, ${x - 0.92 * r}px ${y}px)`;
  return `circle(${r}px at ${x}px ${y}px)`;
}

/** The rim of the still glass, in units of its radius. */
function rimFor(shape: number, prism: number) {
  if (shape === 1) {
    const c = prism * 1.1547;
    const [x, y] = [c * 0.866, c * 0.5].map((v) => v.toFixed(3));
    return <path d={`M0 ${-c} L${x} ${y} L${-x} ${y} Z M0 ${-c} L0 0 M${x} ${y} L0 0 M${-x} ${y} L0 0`} />;
  }
  if (shape === 2) return <path d="M0 -1.24 L0.92 0 L0 1.24 L-0.92 0 Z M0 -0.52 L0.386 0 L0 0.52 L-0.386 0 Z M0 -1.24 L0 -0.52 M0.92 0 L0.386 0 M0 1.24 L0 0.52 M-0.92 0 L-0.386 0" />;
  return <circle cx="0" cy="0" r="1" />;
}

export function LiquidGlass({ poster, celebrate }: { poster: Poster; celebrate: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const latest = useRef(poster);
  const dragged = useRef(false);
  const figure = useRef<HTMLImageElement | null>(null);
  const celebratedAt = useRef(-Infinity);
  const [mode, setMode] = useState<"css" | "webgl">("css");
  const [motion, setMotion] = useState(false);
  // A WebGL context that comes back after it was lost builds a new engine.
  const [generation, setGeneration] = useState(0);
  const [shape, setShape] = useState(0);
  const [played, setPlayed] = useState(false);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [tone, setTone] = useState<Tone | null>(null);

  useEffect(() => {
    latest.current = poster;
  });

  // With reduced motion the glass stays still: the CSS version, no drifting and no animated morph.
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMotion(!query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // The still glass rests where the shader's would, by the same rules.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = canvas.current;
    if (!motion || !el || !box.current) return;
    const restored = () => setGeneration((g) => g + 1);
    el.addEventListener("webglcontextrestored", restored);
    const e = createEngine(el, box.current, () => latest.current, () => {
      engine.current?.destroy();
      engine.current = null;
      setMode("css");
    });
    if (!e) return () => el.removeEventListener("webglcontextrestored", restored);
    engine.current = e;
    if (figure.current) e.setFigure(figure.current, false);
    setMode("webgl");
    // The theme switch and the system setting both change the stage colors.
    const repaint = () => e.repaint();
    const observer = new MutationObserver(repaint);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", repaint);
    return () => {
      el.removeEventListener("webglcontextrestored", restored);
      observer.disconnect();
      scheme.removeEventListener("change", repaint);
      e.destroy();
      if (engine.current === e) engine.current = null;
      setMode("css");
    };
  }, [motion, generation]);

  const key = `${poster.word}|${poster.aura.join()}`;
  useEffect(() => {
    engine.current?.repaint();
  }, [key]);

  useEffect(() => {
    if (!celebrate) return;
    celebratedAt.current = performance.now();
    if (engine.current) setShape(engine.current.celebrate(latest.current.aura));
    else setShape((s) => (s + 1) % SHAPES.length);
  }, [celebrate]);

  // The mascot drops in under the glass when the brand is ready.
  const figureSrc = poster.figure;
  useEffect(() => {
    if (!figureSrc) return;
    let gone = false;
    const img = new Image();
    img.onload = () => {
      if (gone) return;
      figure.current = img;
      setTone(measureTone(img));
      // It drops in only as part of the ready moment; later (a new engine, a reload long after) it just sits there.
      engine.current?.setFigure(img, performance.now() - celebratedAt.current < 3000);
    };
    img.src = figureSrc;
    return () => {
      gone = true;
    };
  }, [figureSrc]);

  const at = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const change = () => {
    setPlayed(true);
    if (engine.current) setShape(engine.current.next());
    else setShape((s) => (s + 1) % SHAPES.length);
  };

  const layout: Layout | null = size
    ? (() => {
        const { r, prism } = glassSize(size.w, size.h);
        const c = clampCenter(HOME.x * size.w, HOME.y * size.h, size.w, size.h, reach(shape, prism) * r);
        return { r, prism, x: c.x, y: c.y };
      })()
    : null;
  const vars = {
    "--a1": poster.aura[0] ?? "transparent",
    "--a2": poster.aura[1] ?? "transparent",
    "--a3": poster.aura[2] ?? "transparent",
    "--chars": Math.max(4, poster.word.length),
    ...(layout ? { "--gx": `${layout.x}px`, "--gy": `${layout.y}px`, "--r": `${layout.r}px` } : {}),
  } as React.CSSProperties;
  const face = (
    <div className="rv-glass-poster">
      <span className="rv-glass-word">{poster.word}</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {figureSrc ? <img className="rv-glass-fig" src={figureSrc} alt="" data-tone={tone ?? undefined} /> : null}
    </div>
  );
  return (
    <div ref={box} className="rv-glass" data-mode={mode} data-shape={SHAPES[shape]} style={vars}>
      {/* The still glass: the poster, a magnified copy clipped to the shape, and one rim with a soft highlight. */}
      <div className="rv-glass-still" aria-hidden>
        {face}
        <div className="rv-glass-zoom" style={layout ? { clipPath: clipFor(shape, layout) } : undefined}>{face}</div>
        <svg className="rv-glass-rim" viewBox="-1.6 -1.6 3.2 3.2">{rimFor(shape, layout?.prism ?? 1.18)}</svg>
      </div>
      <canvas ref={canvas} className="rv-glass-canvas" aria-hidden />
      <button
        type="button"
        className="rv-glass-hit"
        aria-label={`Glass ${SHAPES[shape]}. Press to change its shape${mode === "webgl" ? ", arrow keys move it" : ""}.`}
        onPointerDown={(e) => {
          dragged.current = false;
          if (!engine.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const p = at(e);
          engine.current.down(p.x, p.y);
        }}
        onPointerMove={(e) => {
          const p = at(e);
          engine.current?.move(p.x, p.y, e.buttons > 0);
        }}
        onPointerUp={() => {
          if (engine.current?.up()) {
            dragged.current = true;
            setPlayed(true);
          }
        }}
        onPointerCancel={() => engine.current?.up()}
        onPointerLeave={() => engine.current?.leave()}
        onClick={() => {
          // A drag is not a click.
          if (dragged.current) {
            dragged.current = false;
            return;
          }
          change();
        }}
        onKeyDown={(e) => {
          const step = { ArrowLeft: [-0.04, 0], ArrowRight: [0.04, 0], ArrowUp: [0, -0.04], ArrowDown: [0, 0.04] }[e.key];
          if (!step || !engine.current) return;
          e.preventDefault();
          engine.current.nudge(step[0], step[1]);
          setPlayed(true);
        }}
      />
      <p className={`rv-glass-hint${played || celebrate ? " rv-glass-hint-gone" : ""}`} aria-hidden>
        <span className="rv-hint-touch">{mode === "webgl" ? "Tap the glass, or drag it across the type" : "Tap the glass to change its shape"}</span>
        <span className="rv-hint-fine">{mode === "webgl" ? "Click the glass, or drag it across the type" : "Click the glass to change its shape"}</span>
      </p>
    </div>
  );
}
