import { useLayoutEffect, useRef } from "react";
import { random } from "remotion";
import { EASE, FONT, tween } from "./premium";

export type V3 = [number, number, number];
export type V4 = [number, number, number, number];

const WORD_BOX = { x0: -1.5, y0: -0.12, w: 3.0, h: 2.4 };
const FACE_BOX = { x0: -1.45, y0: -1.6, w: 2.9, h: 1.6 };

const SPACING = -0.005;

const edt1d = (f: Float64Array, d: Float64Array, v: Int32Array, z: Float64Array, n: number) => {
  let k = 0;
  v[0] = 0;
  z[0] = -1e20;
  z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s = 0;
    do {
      const r = v[k]!;
      s = (f[q]! + q * q - f[r]! - r * r) / (2 * q - 2 * r);
    } while (s <= z[k]! && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1]! < q) k++;
    const r = v[k]!;
    d[q] = (q - r) * (q - r) + f[r]!;
  }
};

const edt = (g: Float64Array, w: number, h: number) => {
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = g[y * w + x]!;
    edt1d(f, d, v, z, h);
    for (let y = 0; y < h; y++) g[y * w + x] = d[y]!;
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = g[y * w + x]!;
    edt1d(f, d, v, z, w);
    for (let x = 0; x < w; x++) g[y * w + x] = d[x]!;
  }
};

const blur = (src: Float32Array, w: number, h: number, sigma: number) => {
  const r = Math.ceil(sigma * 2.5);
  const k = Array.from({ length: r * 2 + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigma * sigma)));
  const sum = k.reduce((a, b) => a + b, 0);
  const pass = (from: Float32Array, horizontal: boolean) => {
    const out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let acc = 0;
        for (let i = -r; i <= r; i++) {
          const sx = horizontal ? Math.max(0, Math.min(w - 1, x + i)) : x;
          const sy = horizontal ? y : Math.max(0, Math.min(h - 1, y + i));
          acc += from[sy * w + sx]! * k[i + r]!;
        }
        out[y * w + x] = acc / sum;
      }
    }
    return out;
  };
  return pass(pass(src, true), false);
};

const canvas2d = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext("2d", { willReadFrequently: true })! };
};

const distance = (ctx: CanvasRenderingContext2D, w: number, h: number, ppu: number, grow: number, soften: number) => {
  const px = ctx.getImageData(0, 0, w, h).data;
  const outer = new Float64Array(w * h);
  const inner = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const a = px[i * 4 + 3]! / 255;
    outer[i] = a >= 1 ? 0 : a <= 0 ? 1e20 : Math.max(0, 0.5 - a) ** 2;
    inner[i] = a >= 1 ? 1e20 : a <= 0 ? 0 : Math.max(0, a - 0.5) ** 2;
  }
  edt(outer, w, h);
  edt(inner, w, h);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      out[(h - 1 - y) * w + x] = Math.min(0.5, (Math.sqrt(outer[i]!) - Math.sqrt(inner[i]!)) / ppu - grow);
    }
  }
  return blur(out, w, h, soften);
};

export type GlassWord = { lines: string[]; width: number; leading?: number; grow?: number; weight?: number; align?: "left" | "center" };
export type FaceLine = { text: string; y: number; size: number; weight?: number };
export type Face = { lines: FaceLine[] };

type Field = { data: Float32Array; w: number; h: number };

const cache = new Map<string, unknown>();
const once = <T,>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
};

const wordField = (word: GlassWord): Field =>
  once(`word${JSON.stringify(word)}`, () => {
    const ppu = 400;
    const w = Math.round(WORD_BOX.w * ppu);
    const h = Math.round(WORD_BOX.h * ppu);
    const { ctx } = canvas2d(w, h);
    const grow = word.grow ?? 0.012;
    const leading = word.leading ?? 0.86;
    const setFont = (px: number) => {
      ctx.font = `${word.weight ?? 640} ${px}px "${FONT.display}"`;
      ctx.letterSpacing = `${px * SPACING}px`;
    };
    setFont(1000);
    const widest = Math.max(...word.lines.map((l) => ctx.measureText(l).width - SPACING * 1000));
    const em = ((word.width - grow * 2) * ppu * 1000) / widest;
    setFont(em);
    const last = ctx.measureText(word.lines[word.lines.length - 1]!);
    const floor = h + WORD_BOX.y0 * ppu;
    const bottom = floor - grow * ppu - Math.max(em * 0.012, last.actualBoundingBoxDescent);
    word.lines.forEach((line, i) => {
      const lw = ctx.measureText(line).width - em * SPACING;
      const x = word.align === "left" ? w / 2 - (word.width * ppu) / 2 + grow * ppu : (w - lw) / 2;
      ctx.fillText(line, x, bottom - (word.lines.length - 1 - i) * em * leading);
    });
    return { data: distance(ctx, w, h, ppu, grow, 1.7), w, h };
  });

const faceField = (face: Face): Field =>
  once(`face${JSON.stringify(face)}`, () => {
    const ppu = 520;
    const w = Math.round(FACE_BOX.w * ppu);
    const h = Math.round(FACE_BOX.h * ppu);
    const { ctx } = canvas2d(w, h);
    ctx.textAlign = "center";
    face.lines.forEach((l) => {
      const px = l.size * ppu;
      ctx.font = `${l.weight ?? 640} ${px}px "${FONT.display}"`;
      ctx.letterSpacing = `${-px * 0.03}px`;
      ctx.fillText(l.text, w / 2 - px * 0.015, -l.y * ppu);
    });
    return { data: distance(ctx, w, h, ppu, 0, 0.7), w, h };
  });

const lattice = (x: number, y: number, seed: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const noiseField = () =>
  once("noise", () => {
    const n = 512;
    const data = new Float32Array(n * n * 4);
    const bases = [8, 8, 32, 64];
    for (let c = 0; c < 4; c++) {
      const octaves = c < 2 ? 6 : c === 2 ? 4 : 3;
      let amp = 0.5;
      let total = 0;
      for (let o = 0; o < octaves; o++) {
        const p = bases[c]! << o;
        const seed = c * 31 + o * 7 + 3;
        for (let y = 0; y < n; y++) {
          const v = (y / n) * p;
          const y0 = Math.floor(v);
          const fy = v - y0;
          const sy = fy * fy * (3 - 2 * fy);
          for (let x = 0; x < n; x++) {
            const u = (x / n) * p;
            const x0 = Math.floor(u);
            const fx = u - x0;
            const sx = fx * fx * (3 - 2 * fx);
            const x1 = (x0 + 1) % p;
            const y1 = (y0 + 1) % p;
            const a = lattice(x0, y0, seed);
            const b = lattice(x1, y0, seed);
            const d = lattice(x0, y1, seed);
            const e = lattice(x1, y1, seed);
            data[(y * n + x) * 4 + c]! += amp * (a + (b - a) * sx + (d - a) * sy + (a - b - d + e) * sx * sy);
          }
        }
        total += amp;
        amp *= 0.5;
      }
      for (let i = 0; i < n * n; i++) data[i * 4 + c]! /= total;
    }
    return { data, w: n, h: n };
  });

export type Plate = { key: string; w: number; h: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void };

const VERT = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const MAIN = `#version 300 es
precision highp float;
precision highp sampler2D;
out vec4 outColor;
uniform sampler2D uA, uB, uC, uE0, uE1, uPlate, uNoise;
uniform vec3 uCam;
uniform vec3 uLens;
uniform float uT, uWarm, uDim, uSea;
uniform vec4 uG0, uG1;
uniform vec4 uS0, uS1;
uniform vec4 uK0, uK1;
uniform float uSun, uBody;
uniform float uMix, uFog0, uFog1, uHeat;
uniform vec2 uSweep;
uniform vec4 uGlow0;
uniform vec3 uGlowCol0, uGlowCol1, uRows1, uRowY;
uniform vec4 uP, uPs;
uniform vec3 uMist;
uniform float uRed;
uniform vec4 uThick;
vec2 body(int id){ return id == 0 ? uThick.xy : uThick.zw; }
const float FAR = 1e5;
#define SUN normalize(vec3(uSun, 0.016 + 0.022 * uWarm, -1.0))
#define KEY normalize(vec3(-0.26, 0.52, -1.0))
#define FILL normalize(vec3(-0.62, 0.62, 0.55))

vec4 nz(vec2 p){ return textureLod(uNoise, p, 0.0); }
vec4 nzs(vec2 p){
  vec2 u = p * 512.0 - 0.5;
  vec2 i = floor(u), f = fract(u);
  vec2 g = 1.0 - f;
  vec2 w0 = g * g * g / 6.0;
  vec2 w1 = 2.0 / 3.0 - 0.5 * f * f * (2.0 - f);
  vec2 w2 = 2.0 / 3.0 - 0.5 * g * g * (2.0 - g);
  vec2 w3 = f * f * f / 6.0;
  vec2 a = w0 + w1, b = w2 + w3;
  vec2 h0 = (i - 0.5 + w1 / a) / 512.0;
  vec2 h1 = (i + 1.5 + w3 / b) / 512.0;
  return (nz(h0) * a.x + nz(vec2(h1.x, h0.y)) * b.x) * a.y + (nz(vec2(h0.x, h1.y)) * a.x + nz(h1) * b.x) * b.y;
}
vec4 nzl(vec2 p, float l){ return textureLod(uNoise, p, l); }
float sq(float x){ return x * x; }

vec3 skyBase(vec3 rd){
  float h = max(rd.y, 0.0);
  float az = rd.z < 0.0 ? exp(-sq((rd.x / max(-rd.z, 0.05) - SUN.x / -SUN.z) / 0.42)) : 0.0;
  vec3 cold = mix(vec3(0.036, 0.070, 0.094) + az * vec3(0.085, 0.112, 0.122), vec3(0.006, 0.016, 0.030), 1.0 - exp(-h * 5.2));
  vec3 hz = mix(vec3(0.17, 0.052, 0.050), vec3(0.62, 0.19, 0.042), az);
  vec3 warm = mix(hz, vec3(0.085, 0.034, 0.062), 1.0 - exp(-h * 11.0));
  warm = mix(warm, vec3(0.016, 0.026, 0.060), 1.0 - exp(-h * 3.4));
  return mix(cold, warm, uWarm);
}

vec3 sky(vec3 rd){
  vec3 c = skyBase(rd);
  float s = max(dot(rd, SUN), 0.0);
  vec3 sc = mix(vec3(0.50, 0.64, 0.70), vec3(1.0, 0.50, 0.17), uWarm);
  float pw = mix(0.20, 1.0, uWarm);
  float k = rd.y > 0.0 ? 1.0 : exp(rd.y * 40.0);
  if (rd.y > 0.001 && rd.z < 0.0) {
    vec2 q = rd.xz / (rd.y + 0.11);
    float n = nzl(q * vec2(0.022, 0.075) + vec2(uT * 0.0012, 0.0), 1.0).x;
    float m = nzl(q * vec2(0.05, 0.19) + 0.37 + vec2(uT * 0.0016, 0.0), 1.0).y;
    float cl = smoothstep(0.46, 0.70, n * 0.72 + m * 0.34) * smoothstep(0.0, 0.08, rd.y);
    vec3 lit = mix(vec3(0.050, 0.075, 0.095), vec3(0.27, 0.080, 0.058), uWarm) * (0.30 + 2.2 * pow(s, 18.0));
    c = mix(c, lit, cl * 0.7);
  }
  c += sc * (pow(s, 14.0) * 0.06 + pow(s, 90.0) * 0.22 + pow(s, 900.0) * 1.1) * pw * k;
  c += sc * smoothstep(0.99962, 0.99978, s) * 14.0 * uWarm * uWarm * uWarm * smoothstep(-0.0005, 0.0012, rd.y);
  float box = smoothstep(0.88, 0.95, dot(rd, FILL));
  c += box * mix(vec3(0.40, 0.52, 0.58), vec3(1.25, 0.86, 0.60), uWarm) * 1.35;
  float strip = smoothstep(0.05, 0.0, abs(rd.x - 0.72)) * smoothstep(-0.1, 0.3, rd.y) * step(0.0, rd.z);
  c += strip * mix(vec3(0.35, 0.45, 0.52), vec3(0.9, 0.55, 0.36), uWarm);
  return c * uDim;
}

vec3 sea(vec3 ro, vec3 rd, float t){
  vec3 p = ro + rd * t;
  float lod = clamp(log2(t * 0.16), 0.0, 6.0);
  vec2 a = nzl(p.xz * vec2(0.055, 0.12) + vec2(uT * 0.004, uT * 0.010), lod).xy - 0.5;
  vec2 b = nzl(p.xz * vec2(0.17, 0.40) + vec2(-uT * 0.010, uT * 0.022), lod + 0.4).yx - 0.5;
  vec2 g = nzl(p.xz * vec2(0.6, 1.3) + vec2(uT * 0.03, uT * 0.05), lod + 0.6).zx - 0.5;
  float fade = 1.0 / (1.0 + t * 0.012);
  vec2 s = (a * 0.30 + b * 0.24 + g * 0.08) * fade;
  vec3 n = normalize(vec3(s.x, 1.0, s.y * 1.5));
  vec3 r = reflect(rd, n);
  r.y = abs(r.y) + 0.004;
  r = normalize(r);
  float f = 0.03 + 0.97 * pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 5.0);
  vec3 deep = mix(vec3(0.005, 0.016, 0.023), vec3(0.010, 0.020, 0.030), uWarm) * uDim;
  vec3 c = mix(deep, sky(r), clamp(f, 0.0, 0.92));
  float az = rd.x / max(-rd.z, 0.05) - SUN.x / -SUN.z;
  float path = exp(-sq(az / (0.050 + 0.13 * clamp(-rd.y * 2.5, 0.0, 1.0))));
  float sp = smoothstep(0.02, 0.17, s.y / fade * 1.5 + (g.x) * 0.35);
  vec3 sc = mix(vec3(0.55, 0.70, 0.78) * 0.30, vec3(1.0, 0.45, 0.13) * 2.6, uWarm);
  c += sc * path * sp * step(rd.z, 0.0) * uDim * 0.8;
  float haze = 1.0 - exp(-t * 0.010);
  return mix(c, sky(normalize(vec3(rd.x, 0.004, rd.z))), haze * 0.75);
}

vec3 env(vec3 ro, vec3 rd){
  if (rd.y < -0.0004) return sea(ro, rd, (uSea - ro.y) / rd.y);
  return sky(rd);
}

float word2(vec2 q, int id){
  vec2 uv = (q - vec2(-1.5, -0.12)) / vec2(3.0, 2.4);
  if (id == 1) return textureLod(uC, uv, 0.0).r;
  float a = textureLod(uA, uv, 0.0).r;
  if (uMix <= 0.0) return a;
  float b = textureLod(uB, uv, 0.0).r;
  if (uMix >= 1.0) return b;
  a += 0.16 * uMix * uMix * uMix;
  b += 0.16 * (1.0 - uMix) * (1.0 - uMix) * (1.0 - uMix);
  float h = clamp(0.5 + 0.5 * (b - a) / 0.15, 0.0, 1.0);
  return mix(b, a, h) - 0.15 * h * (1.0 - h);
}

float glass(vec3 p, int id){
  float d = word2(p.xy, id);
  vec2 h = body(id);
  vec2 w = vec2(d + h.y, abs(p.z) - h.x + h.y);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - h.y;
}

vec3 glassN(vec3 p, int id){
  vec2 e = vec2(0.0042, -0.0042);
  return normalize(e.xyy * glass(p + e.xyy, id) + e.yyx * glass(p + e.yyx, id) + e.yxy * glass(p + e.yxy, id) + e.xxx * glass(p + e.xxx, id));
}

vec4 place(int id){ return id == 0 ? uG0 : uG1; }
vec3 turn(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(c * v.x - s * v.z, v.y, s * v.x + c * v.z); }

float glassHit(vec3 ro, vec3 rd, int id, int steps){
  vec3 lo = vec3(-1.45, -0.05, -body(id).x);
  vec3 hi = vec3(1.45, 2.24, body(id).x);
  vec3 iv = 1.0 / rd;
  vec3 t0 = (lo - ro) * iv, t1 = (hi - ro) * iv;
  vec3 mn = min(t0, t1), mx = max(t0, t1);
  float tn = max(max(mn.x, mn.y), max(mn.z, 0.0)), tf = min(mx.x, min(mx.y, mx.z));
  if (tn > tf) return -1.0;
  float t = tn;
  for (int i = 0; i < steps; i++) {
    float d = glass(ro + rd * t, id);
    if (d < 0.0009) return t;
    t += d * 0.96;
    if (t > tf) return -1.0;
  }
  return glass(ro + rd * t, id) < 0.01 ? t : -1.0;
}

vec4 boxHit(vec3 ro, vec3 rd, vec3 c, vec3 h){
  vec3 m = 1.0 / rd;
  vec3 n = m * (ro - c);
  vec3 k = abs(m) * h;
  vec3 t1 = -n - k, t2 = -n + k;
  float tn = max(max(t1.x, t1.y), t1.z), tf = min(min(t2.x, t2.y), t2.z);
  if (tn > tf || tn < 0.0) return vec4(FAR, 0.0, 0.0, 0.0);
  vec3 nn = -sign(rd) * step(t1.yzx, t1.xyz) * step(t1.zxy, t1.xyz);
  return vec4(tn, nn);
}

void slab(int i, out vec3 c, out vec3 h){
  vec4 s = i == 0 ? uS0 : uS1;
  vec4 k = i == 0 ? uK0 : uK1;
  float bottom = uSea - 0.4;
  c = vec3(s.x, (s.y + bottom) * 0.5, s.z - k.y * 0.5);
  h = vec3(k.x, (s.y - bottom) * 0.5, k.y * 0.5);
}

float opaque(vec3 ro, vec3 rd, out vec3 n, out int id){
  float t = FAR; id = -1; n = vec3(0.0, 1.0, 0.0);
  for (int i = 0; i < 2; i++) {
    vec4 s = i == 0 ? uS0 : uS1;
    if (s.w < 0.5) continue;
    vec3 c, h; slab(i, c, h);
    vec4 b = boxHit(ro, rd, c, h);
    if (b.x < t) { t = b.x; n = b.yzw; id = i; }
  }
  if (uP.w > 0.5) {
    vec4 b = boxHit(ro, rd, uP.xyz, uPs.xyz);
    if (b.x < t) { t = b.x; n = b.yzw; id = 2; }
  }
  return t;
}

float face(int i, vec2 p){
  vec2 uv = (p - vec2(-1.45, -1.6)) / vec2(2.9, 1.6);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.5;
  return min(0.5, i == 0 ? textureLod(uE0, uv, 0.0).r + uGlow0.z : textureLod(uE1, uv, 0.0).r + uGlow0.w);
}

float halo(float d){ return 0.26 * exp(-max(d, 0.0) * 24.0) + uGlow0.y * max(exp(-max(d, 0.0) * 5.0) - 0.0821, 0.0); }

vec3 glowAt(int i, vec2 p){
  if (i == 0) return uGlowCol0 * uGlow0.x;
  float r = mix(uRows1.z, mix(uRows1.y, uRows1.x, smoothstep(-0.03, 0.03, p.y - uRowY.x)), smoothstep(-0.03, 0.03, p.y - uRowY.y));
  return uGlowCol1 * r;
}

vec3 fillLight(vec3 n){
  vec3 c = mix(vec3(0.17, 0.23, 0.275), vec3(0.30, 0.225, 0.205), uWarm);
  return c * (0.36 + 0.9 * max(dot(n, FILL), 0.0) + 0.22 * max(n.y, 0.0)) * uDim;
}

vec3 stoneAlb(int i, vec3 p, vec3 n){
  vec2 q = n.y > 0.5 ? p.xz : p.xy;
  vec4 a = nz(q * 0.21 + 0.13);
  vec4 b = nz(q * 0.83 + 0.41);
  float v = 0.30 + 0.75 * a.x + 0.55 * (b.y - 0.5) + 0.5 * (b.w - 0.5);
  vec4 k = i == 0 ? uK0 : uK1;
  vec3 dark = mix(vec3(0.060, 0.068, 0.076), vec3(0.150, 0.158, 0.165), v);
  vec3 pale = mix(vec3(0.200, 0.190, 0.180), vec3(0.380, 0.355, 0.330), v);
  return mix(dark, pale, k.z);
}

vec3 stoneLite(int i, vec3 p, vec3 n){
  vec4 s = i == 0 ? uS0 : uS1;
  vec3 c = stoneAlb(i, p, n) * fillLight(n) * 1.4;
  if (n.y > 0.5) c += stoneAlb(i, p, n) * mix(vec3(0.12, 0.16, 0.18), vec3(1.2, 0.58, 0.28), uWarm) * uDim * 0.6;
  if (n.z > 0.5) {
    float d = face(i, vec2(p.x - s.x, p.y - s.y));
    c += glowAt(i, vec2(p.x - s.x, p.y - s.y)) * (smoothstep(0.004, -0.004, d) + 0.10 * max(exp(-max(d, 0.0) * 9.0) - 0.0111, 0.0));
  }
  return c;
}

vec3 plateLite(vec3 p, vec3 n){
  if (n.z > 0.5) {
    vec2 uv = (p.xy - uP.xy) / uPs.xy * 0.5 + 0.5;
    vec4 c = texture(uPlate, uv);
    return c.rgb * c.rgb * (fillLight(n) * 2.0 + (1.0 - c.a) * 1.2);
  }
  return vec3(0.04) * fillLight(n);
}

vec3 solid(vec3 ro, vec3 rd){
  vec3 n; int id;
  float t = opaque(ro, rd, n, id);
  if (id >= 0) {
    vec3 p = ro + rd * t;
    if (p.y > uSea) return id == 2 ? plateLite(p, n) : stoneLite(id, p, n);
  }
  return env(ro, rd);
}

float fogMask(vec2 q, int id){
  float amt = id == 0 ? uFog0 : uFog1;
  vec4 a = nz(q * vec2(0.42, 0.34) + float(id) * 0.3);
  float n = a.x * 0.75 + a.y * 0.35;
  float level = amt * 1.75 - 0.42;
  return smoothstep(-0.16, 0.16, level - n * 0.72 - (q.y - 0.2) * 0.22 + 0.10);
}

vec3 frost(vec3 n, vec3 rd, vec2 q, float depth){
  float s = max(dot(rd, SUN), 0.0);
  float az = exp(-sq((rd.x / max(-rd.z, 0.05) - SUN.x / -SUN.z) / 0.30));
  vec3 amb = mix(vec3(0.44, 0.57, 0.63), vec3(0.66, 0.46, 0.36), uWarm);
  float shade = 0.20 + 0.80 * max(dot(n, FILL), 0.0) + 0.14 * n.y;
  vec3 back = mix(vec3(0.21, 0.315, 0.37), vec3(1.25, 0.52, 0.20), uWarm) * (0.45 + 0.75 * az);
  float rim = pow(1.0 - abs(n.z), 1.6);
  float mott = 0.92 + 0.30 * (nzs(q * 0.5).y - 0.5) + 0.12 * (nz(q * 5.0).w - 0.5);
  return (amb * shade * 0.40 + back * (0.50 + 1.15 * rim)) * mott * uDim;
}

vec3 hot(float k, vec2 q){
  float n = nzs(q * 0.5 + vec2(uT * 0.03, -uT * 0.05)).x;
  float x = clamp(k * (0.72 + 0.56 * n), 0.0, 1.2);
  return vec3(4.6 * pow(x, 1.7), 1.35 * pow(x, 3.0), 0.22 * pow(x, 5.0));
}

vec3 glassLite(vec3 ro, vec3 rd, int id, float t){
  vec4 g = place(id);
  vec3 lo = turn(ro - g.xyz, g.w), ld = turn(rd, g.w);
  vec3 p = lo + ld * t;
  vec3 n = glassN(p, id);
  vec3 wn = turn(n, -g.w);
  vec3 wp = ro + rd * t;
  float f = 0.04 + 0.96 * pow(1.0 - clamp(dot(-rd, wn), 0.0, 1.0), 5.0);
  vec3 r = refract(rd, wn, 0.70);
  vec3 c = mix(solid(wp - wn * 0.3, r) * vec3(0.80, 0.93, 0.92), sky(reflect(rd, wn)), f);
  float m = fogMask(p.xy, id);
  c = mix(c, frost(wn, rd, p.xy, -word2(p.xy, id)), m * 0.93);
  if (id == 0 && uHeat > 0.0) c = mix(c, hot(uHeat, p.xy), smoothstep(0.02, 0.24, uHeat));
  return c;
}

vec3 world(vec3 ro, vec3 rd, int skip){
  vec3 n; int oid;
  float to = opaque(ro, rd, n, oid);
  if (rd.y < 0.0) to = min(to, (uSea - ro.y) / rd.y);
  for (int id = 0; id < 2; id++) {
    vec4 g = place(id);
    if (id == skip || g.y < -40.0) continue;
    float t = glassHit(turn(ro - g.xyz, g.w), turn(rd, g.w), id, 26);
    if (t > 0.0 && t < to) return glassLite(ro, rd, id, t);
  }
  return solid(ro, rd);
}

vec3 through(vec3 p, vec3 rd, vec3 n, float ior, int id, out float path){
  vec4 g = place(id);
  vec3 d = refract(rd, n, 1.0 / ior);
  vec3 q = p - n * 0.006;
  path = 0.0;
  for (int b = 0; b < 3; b++) {
    float t = 0.0;
    for (int i = 0; i < 26; i++) {
      float s = -glass(q + d * t, id);
      if (s < 0.0010 && i > 0) break;
      t += max(s, 0.0025) * 0.98;
      if (t > 3.0) break;
    }
    path += t;
    q += d * t;
    vec3 m = -glassN(q, id);
    vec3 o = refract(d, m, ior);
    if (dot(o, o) > 0.01) { d = o; q -= m * 0.008; break; }
    d = reflect(d, m);
    q += m * 0.008;
  }
  return world(turn(q, -g.w) + g.xyz, normalize(turn(d, -g.w)), id);
}

vec3 glassFull(vec3 ro, vec3 rd, int id, float t){
  vec4 g = place(id);
  vec3 lo = turn(ro - g.xyz, g.w), ld = turn(rd, g.w);
  vec3 p = lo + ld * t;
  vec3 n = glassN(p, id);
  vec4 w1 = nzl(p.xy * 0.10 + float(id) * 0.2, 1.5);
  vec3 wav = vec3(w1.xy - 0.5, 0.0) * 0.16;
  float m = fogMask(p.xy, id);
  float amt = id == 0 ? uFog0 : uFog1;
  float run = nzs(vec2(p.x * 1.5 + 0.21, p.y * 0.035 + 0.3)).z;
  float tail = nzs(vec2(p.x * 0.7, 0.4)).x;
  float streak = smoothstep(0.60, 0.68, run) * smoothstep(0.10, -0.25, p.y - 1.9 * tail + 0.35);
  m *= 1.0 - 0.45 * streak * smoothstep(0.2, 0.6, amt);
  n = normalize(n + wav);
  float cs = clamp(dot(-ld, n), 0.0, 1.0);
  float f = 0.04 + 0.96 * pow(1.0 - cs, 5.0);
  vec3 col = vec3(0.0);
  {
    float path;
    vec3 a = through(p, ld, n, 1.42, id, path);
    vec3 b = through(p, ld, n, 1.475, id, path);
    vec3 c = through(p, ld, n, 1.535, id, path);
    col = vec3(a.r, b.g, c.b) * exp(-path * vec3(0.62, 0.16, 0.22) * mix(1.0, 0.45, uWarm));
    col += mix(vec3(0.040, 0.072, 0.082), id == 1 ? vec3(3.3, 2.05, 1.15) * (0.55 + 0.55 * smoothstep(1.6, -0.6, p.x - p.y * 0.9 + 0.8)) * (0.55 + 0.9 * w1.x) : vec3(0.235, 0.135, 0.080) + uBody * vec3(1.15, 0.66, 0.30) * (0.62 + 0.76 * w1.x), uWarm) * min(path, 0.8) * uDim;
    vec3 wr = turn(reflect(ld, n), -g.w);
    vec3 wp = ro + rd * t;
    vec3 rf = wr.y < 0.0 ? solid(wp, wr) : sky(wr);
    col = mix(col, rf, f) + sky(wr) * 0.035;
  }
  vec3 wn = turn(n, -g.w);
  vec3 fr = frost(wn, rd, p.xy, -word2(p.xy, id));
  col = mix(col * mix(1.0, 1.5, m), fr, m * 0.80) + sky(turn(reflect(ld, n), -g.w)) * (f * 0.5 + 0.03) * m;
  float sw = exp(-sq((p.x + p.y * 0.25 - (id == 0 ? uSweep.x : uSweep.y)) / 0.13));
  col += sw * mix(vec3(0.75, 1.05, 1.15), vec3(1.6, 1.1, 0.6), uWarm) * (0.25 + 0.75 * (1.0 - cs));
  if (id == 0) {
    if (uHeat > 0.0) {
      float edge = 0.62 + 0.38 * smoothstep(0.0, 0.07, -word2(p.xy, 0));
      col = mix(col, hot(uHeat * edge * (0.7 + 0.3 * cs), p.xy), smoothstep(0.02, 0.24, uHeat)) + sky(turn(reflect(ld, n), -g.w)) * f * uHeat;
    }
  }
  return col;
}

vec3 caustic(vec3 p){
  vec3 L = KEY;
  vec3 lit = vec3(1.0);
  for (int id = 0; id < 2; id++) {
    vec4 g = place(id);
    if (g.y < -40.0) continue;
    vec3 lo = turn(p - g.xyz, g.w), ld = turn(L, g.w);
    float t = -lo.z / ld.z;
    if (t < 0.0) continue;
    vec2 q = lo.xy + ld.xy * t;
    if (q.y < -0.1 || q.y > 2.25 || abs(q.x) > 1.48) continue;
    vec4 nn = nz(q * 0.55 + 0.2);
    q += (nn.xy - 0.5) * 0.10 * min(t, 1.2);
    float soft = 0.012 + 0.03 * t;
    float fg = id == 0 ? uFog0 : uFog1;
    vec3 d = vec3(word2(q, id)) + vec3(-0.012, 0.0, 0.014) * (0.6 + t);
    vec3 inside = smoothstep(vec3(soft), vec3(-soft), d);
    vec3 ring = exp(-((d + 0.068) * (d + 0.068)) / (soft * soft * 0.35 + 0.00012));
    vec3 outer = exp(-((d - 0.034) * (d - 0.034)) / (soft * soft * 0.5 + 0.0002));
    float web = pow(smoothstep(0.36, 0.0, abs(nz(q * 0.9 + 0.6).x - 0.5) * 3.2), 3.0);
    vec3 clear = mix(vec3(1.0), 0.34 + ring * 3.4 + web * inside * 1.1, inside) + outer * 0.55;
    vec3 foggy = mix(vec3(1.0), vec3(0.42), inside);
    lit *= mix(clear, foggy, clamp(fg * 1.2, 0.0, 1.0));
  }
  return lit;
}

float under(vec3 p){
  float k = 1.0;
  for (int id = 0; id < 2; id++) {
    vec4 g = place(id);
    if (g.y < -40.0) continue;
    vec3 lo = turn(p - g.xyz, g.w);
    float lift = max(-lo.y, 0.0);
    float d = word2(vec2(lo.x, 0.03), id);
    float s = 0.07 + lift * 0.5;
    k *= 1.0 - 0.72 * exp(-lift * 3.5) * exp(-sq(max(abs(lo.z) - 0.12, 0.0) / s)) * smoothstep(0.09 + lift, -0.03, d);
  }
  return k;
}

float relief(vec2 q){
  vec4 a = nzs(q * 0.17 + 0.05);
  vec4 b = nzs(q * vec2(0.34, 0.52) + a.xy * 0.12);
  float vein = 1.0 - smoothstep(0.0, 0.03, abs(b.x - 0.5));
  return a.x * 1.1 + b.y * 0.7 - vein * 0.035 + nzs(q * 0.9).z * 0.07;
}

vec3 stoneFull(int i, vec3 ro, vec3 rd, vec3 p, vec3 n){
  vec4 s = i == 0 ? uS0 : uS1;
  vec4 k = i == 0 ? uK0 : uK1;
  vec2 q = n.y > 0.5 ? p.xz : n.z > 0.5 ? p.xy : p.zy;
  q += float(i) * 3.1;
  float e = 0.0016;
  float h0 = relief(q);
  float hx = relief(q + vec2(e * 4.0, 0.0));
  float hy = relief(q + vec2(0.0, e * 4.0));
  vec2 gr = vec2(hx - h0, hy - h0) / (e * 4.0) * mix(0.075, 0.055, k.z);
  if (n.y > 0.5) gr *= 0.45;
  vec3 alb = stoneAlb(i, vec3(q, q.y), vec3(0.0, 0.0, 1.0));
  vec3 col;
  if (n.y > 0.5) {
    float pud = smoothstep(0.44, 0.56, nz(p.xz * vec2(0.20, 0.30) + 0.31 + float(i) * 0.4).x);
    float edge = min(s.z - p.z, min(p.x - s.x + k.x, s.x + k.x - p.x));
    pud *= smoothstep(0.02, 0.10, edge + (h0 - 0.9) * 0.10);
    vec3 bn = normalize(vec3(-gr.x, 1.0, -gr.y));
    vec2 rp = nz(p.xz * 0.5 + uT * 0.006).xy - 0.5;
    vec3 wn = normalize(mix(bn * vec3(0.55, 1.0, 0.55), vec3(rp.x * 0.03, 1.0, rp.y * 0.03), pud));
    vec3 key = mix(vec3(0.15, 0.21, 0.24), vec3(2.9, 1.42, 0.60), uWarm) * uDim;
    float ao = under(p);
    vec3 ca = caustic(p);
    col = alb * mix(0.75, 0.42, pud) * (fillLight(bn) * 1.5 * ao + key * max(dot(bn, KEY), 0.0) * 2.0 * ca * mix(0.7, 1.0, ao));
    float fr = 0.03 + 0.97 * pow(1.0 - clamp(dot(-rd, wn), 0.0, 1.0), 5.0);
    vec3 r = reflect(rd, wn); r.y = abs(r.y);
    vec3 rc = world(p + vec3(0.0, 0.004, 0.0), normalize(r), -1);
    col += rc * mix(fr * 0.75 + 0.05, fr + 0.16, pud);
    vec3 L = place(0).xyz;
    float dz = length(vec2((p.z - L.z), max(abs(p.x - L.x) - 0.9, 0.0)));
    col += alb * vec3(3.4, 1.1, 0.22) * uHeat * uHeat * exp(-dz * 1.6) * 2.6;
    float lip = smoothstep(0.022, 0.0, edge);
    col += lip * mix(vec3(0.10, 0.14, 0.16), vec3(0.42, 0.28, 0.18), uWarm) * uDim * (0.5 + h0 * 0.6);
    return col;
  }
  if (n.z > 0.5) {
    vec2 fp = vec2(p.x - s.x, p.y - s.y);
    float d = face(i, fp);
    float ex = 0.0035;
    vec2 gd = vec2(face(i, fp + vec2(ex, 0.0)) - face(i, fp - vec2(ex, 0.0)), face(i, fp + vec2(0.0, ex)) - face(i, fp - vec2(0.0, ex))) / (2.0 * ex);
    float wall = smoothstep(0.002, -0.004, d) * smoothstep(-0.030, -0.014, d);
    float in_ = smoothstep(0.003, -0.005, d);
    vec3 bn = normalize(vec3(-gr * (1.0 - in_), 1.0) + vec3(-gd, 0.0) * wall * -1.7);
    float drip = nzs(vec2(p.x * 0.9 + float(i), p.y * 0.05)).y;
    float wet = smoothstep(0.42, 0.62, drip) * 0.7 + 0.3 * smoothstep(0.35, 0.0, -fp.y);
    float ao = mix(1.0, 0.42, in_ * (1.0 - wall));
    ao *= 1.0 - 0.45 * smoothstep(0.03, -0.012, d + 0.02 * dot(normalize(gd + 1e-5), vec2(0.7, -0.7))) * (1.0 - in_);
    float shadeDown = mix(1.0, 0.42, smoothstep(0.0, -1.5, fp.y));
    col = alb * mix(1.0, 0.58, wet * (1.0 - k.z * 0.6)) * fillLight(bn) * 1.55 * ao * shadeDown;
    vec3 hv = normalize(FILL - rd);
    col += pow(max(dot(bn, hv), 0.0), 46.0) * wet * mix(vec3(0.20, 0.26, 0.30), vec3(0.55, 0.42, 0.32), uWarm) * uDim * 0.55;
    vec3 gl = glowAt(i, fp);
    float core = smoothstep(0.004, -0.006, d);
    float fl = 0.86 + 0.28 * (nz(fp * 0.7 + uT * 0.02).x - 0.5);
    col = mix(col, col * 0.4, core * min(1.0, max(gl.r, gl.g)));
    col += gl * core * fl;
    col += gl * (alb * 3.2 + 0.05) * halo(d) * (1.0 - core);
    float hz = exp(-sq(fp.y / 0.5)) * exp(-sq(max(abs(p.x - place(0).x) - 0.8, 0.0) / 0.5));
    col += alb * vec3(3.0, 0.95, 0.2) * uHeat * uHeat * hz * 0.8 * step(0.5, s.w);
    float lip = smoothstep(0.018, 0.0, -fp.y);
    col += lip * mix(vec3(0.16, 0.22, 0.25), vec3(0.85, 0.52, 0.30), uWarm) * uDim * (0.35 + h0 * 0.5);
    float tide = smoothstep(uSea + 0.20 + 0.10 * nz(vec2(p.x * 0.4, 0.2)).x, uSea + 0.10, p.y);
    col *= 1.0 - 0.6 * tide;
    return col;
  }
  return alb * fillLight(n) * 1.3;
}

vec3 plateFull(vec3 ro, vec3 rd, vec3 p, vec3 n){
  if (n.z < 0.5) return vec3(0.05) * fillLight(n) * 3.0 + (n.y > 0.5 ? mix(vec3(0.10, 0.13, 0.15), vec3(0.9, 0.55, 0.3), uWarm) * uDim * 0.7 : vec3(0.0));
  vec2 uv = (p.xy - uP.xy) / uPs.xy * 0.5 + 0.5;
  vec4 c = texture(uPlate, uv);
  vec3 a = c.rgb * c.rgb;
  float gr = nz(vec2(p.x * 0.05, p.y * 1.6)).w;
  float lift = 0.80 + 0.30 * smoothstep(1.2, -0.9, (uv.x - 0.5) * 1.2 - (uv.y - 0.5) * 1.4 + 0.2);
  vec3 col = a * mix(vec3(0.62, 0.70, 0.76) * uDim, vec3(1.0, 0.93, 0.87), uWarm) * uPs.w * lift * (0.96 + 0.08 * gr);
  col += a * (1.0 - c.a) * 1.9;
  vec3 r = reflect(rd, normalize(vec3((nz(p.xy * 0.4).xy - 0.5) * 0.05, 1.0)));
  col += sky(r) * 0.030;
  vec2 e = min(uv, 1.0 - uv) * uPs.xy * 2.0;
  col += smoothstep(0.012, 0.0, min(e.x, e.y)) * 0.10 * uDim;
  return col;
}

float mistAt(vec3 p){
  vec2 fl = vec2(uT * 0.010, -uT * 0.022);
  float a = nzl(p.xy * vec2(0.24, 0.30) + fl + p.z * 0.13, 1.0).x;
  float b = nzl(p.xy * vec2(0.62, 0.70) + fl * 1.9 - p.z * 0.21 + 0.37, 1.0).y;
  float n = smoothstep(0.40, 0.72, a * 0.62 + b * 0.42);
  float low = uMist.x * exp(-max(p.y - uSea, 0.0) / 0.30) * smoothstep(4.4, 1.6, p.z);
  vec2 q = p.xy - uS0.xy;
  float dz = p.z - uS0.z;
  float up = smoothstep(-1.15, -0.62, q.y) * exp(-max(q.y + 0.62, 0.0) / 0.55);
  float seep = uMist.y * uS0.w * step(0.0, dz) * exp(-dz / 0.16) * up * smoothstep(1.6, 0.7, abs(q.x)) * 2.4 * (1.0 - 0.72 * uRed * exp(-sq((q.y - uRowY.z) / 0.24)));
  float dt = p.y - place(0).y;
  float base = uMist.z * step(uS0.y, p.y) * exp(-abs(dt) / 0.20) * smoothstep(1.7, 0.9, abs(p.x - place(0).x)) * smoothstep(1.25, 0.2, abs(p.z - place(0).z - 0.35)) * 1.5;
  return (low + seep + base) * n;
}

vec3 march(vec3 ro, vec3 rd, float tm, vec3 col, float dith){
  if (uMist.x + uMist.y + uMist.z < 0.002) return col;
  float ta = max((ro.z - 2.3 - uS0.z * 0.4) / -rd.z, 0.05), tb = min(tm, (ro.z + 1.6) / -rd.z);
  if (tb <= ta) return col;
  float dt = (tb - ta) / 22.0;
  float tr = 1.0; vec3 acc = vec3(0.0);
  float s = max(dot(rd, SUN), 0.0);
  vec3 mc = (mix(vec3(0.150, 0.205, 0.235), vec3(0.42, 0.20, 0.13), uWarm) * (1.0 - 0.90 * uRed) + mix(vec3(0.06, 0.08, 0.09), vec3(0.9, 0.38, 0.12), uWarm) * pow(s, 10.0)) * uDim;
  for (int i = 0; i < 22; i++) {
    vec3 p = ro + rd * (ta + (float(i) + dith) * dt);
    float d = mistAt(p);
    if (d < 0.001) continue;
    vec2 q = p.xy - uS0.xy - vec2(0.0, uRowY.z);
    vec3 red = vec3(0.95, 0.045, 0.025) * uRed * exp(-dot(q * vec2(0.55, 1.35), q * vec2(0.55, 1.35))) * exp(-max(p.z - uS0.z, 0.0) * 1.6);
    float a = 1.0 - exp(-d * dt * (3.2 - 0.9 * uRed));
    acc += tr * a * (mc + red);
    tr *= 1.0 - a;
  }
  return col * tr + acc;
}

vec3 shade(vec2 px, float dith){
  vec3 rd = normalize(vec3((px.x - uLens.x) / uLens.z, (uLens.y - px.y) / uLens.z, -1.0));
  vec3 ro = uCam;
  vec3 n; int oid;
  float t = opaque(ro, rd, n, oid);
  float tw = rd.y < 0.0 ? (uSea - ro.y) / rd.y : FAR;
  int gid = -1; float tg = min(t, tw);
  for (int id = 0; id < 2; id++) {
    vec4 g = place(id);
    if (g.y < -40.0) continue;
    float h = glassHit(turn(ro - g.xyz, g.w), turn(rd, g.w), id, 96);
    if (h > 0.0 && h < tg) { tg = h; gid = id; }
  }
  vec3 col;
  if (gid >= 0) { col = glassFull(ro, rd, gid, tg); }
  else if (oid >= 0 && t < tw) {
    vec3 p = ro + rd * t;
    col = oid == 2 ? plateFull(ro, rd, p, n) : stoneFull(oid, ro, rd, p, n);
  } else if (tw < FAR) {
    col = sea(ro, rd, tw);
    vec3 p = ro + rd * tw;
    if (tw < 40.0) {
      vec2 w = nzl(p.xz * vec2(0.16, 0.50) + uT * vec2(0.008, 0.03), 2.2).xy - 0.5;
      vec2 w3 = nzl(p.xz * vec2(0.55, 2.6) + uT * vec2(0.01, 0.05), 1.2).zy - 0.5;
      vec3 wn = normalize(vec3(w.x * 0.07 + w3.x * 0.035, 1.0, w.y * 0.16 + w3.y * 0.14));
      vec3 r = normalize(reflect(rd, wn)); r.y = max(r.y, 0.01);
      vec3 rn; int rid;
      float rt = opaque(p, r, rn, rid);
      if (rid >= 0) {
        float f = 0.05 + 0.95 * pow(1.0 - clamp(dot(-rd, wn), 0.0, 1.0), 5.0);
        vec3 rp = p + r * rt;
        vec3 deep = mix(vec3(0.006, 0.017, 0.024), vec3(0.014, 0.018, 0.024), uWarm) * uDim;
        col = deep + stoneLite(rid == 2 ? 0 : rid, rp, rn) * min(0.62, f * 1.7 + 0.12);
        col += max(w.x + w.y * 1.4, 0.0) * mix(vec3(0.05, 0.08, 0.09), vec3(0.16, 0.08, 0.05), uWarm) * uDim;
      }
    }
  } else { col = sky(rd); }
  return march(ro, rd, min(tg, 40.0), col, dith);
}

void main(){
  vec2 px = vec2(gl_FragCoord.x, 1920.0 - gl_FragCoord.y);
  float d = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec3 c = vec3(0.0);
  c += min(shade(px + vec2(-0.125, -0.375), fract(d)), 14.0);
  c += min(shade(px + vec2(0.375, -0.125), fract(d + 0.25)), 14.0);
  c += min(shade(px + vec2(0.125, 0.375), fract(d + 0.5)), 14.0);
  c += min(shade(px + vec2(-0.375, 0.125), fract(d + 0.75)), 14.0);
  outColor = vec4(c * 0.25, 1.0);
}`;

const BLOOM = `#version 300 es
precision highp float;
out vec4 outColor;
uniform sampler2D uSrc;
uniform vec2 uDir;
uniform vec2 uSize;
uniform float uCut;
void main(){
  vec2 uv = gl_FragCoord.xy / uSize;
  vec3 acc = vec3(0.0); float sum = 0.0;
  for (int i = -9; i <= 9; i++) {
    float w = exp(-float(i * i) / 32.0);
    vec3 c = textureLod(uSrc, uv + uDir * float(i), 0.0).rgb;
    if (uCut > 0.0) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uCut, uCut * 2.4, l); c = min(c, 6.0); }
    acc += c * w; sum += w;
  }
  outColor = vec4(acc / sum, 1.0);
}`;

const FINAL = `#version 300 es
precision highp float;
out vec4 outColor;
uniform sampler2D uSrc, uB1, uB2;
uniform float uExpo, uBloom;
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main(){
  vec2 uv = gl_FragCoord.xy / vec2(1080.0, 1920.0);
  vec3 c = texelFetch(uSrc, ivec2(gl_FragCoord.xy), 0).rgb;
  c += (texture(uB1, uv).rgb * 0.26 + texture(uB2, uv).rgb * 0.30) * uBloom;
  c = aces(c * uExpo);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, 1.08);
  outColor = vec4(pow(c, vec3(1.0 / 2.2)), 1.0);
}`;

export type Slab = { x: number; top: number; front: number; half: number; depth: number; pale: number; face: Face };
export type Glass = { word: GlassWord; at: V3; yaw: number; fog: number; sweep?: number; body?: [number, number] };
export type Lens = { eye: V3; f: number; cx: number; cy: number };

export type Scene = {
  t: number;
  lens: Lens;
  warm: number;
  dim: number;
  sea: number;
  hero: Glass & { to?: GlassWord; mix?: number; heat?: number };
  second?: Glass;
  slabs: [Slab | null, Slab | null];
  glow0: { amount: number; color: V3 };
  glow1: { rows: V3; split: [number, number]; color: V3 };
  plate?: { spec: Plate; at: V3; size: V3; power: number };
  mist: V3;
  red: number;
  redY: number;
  sun?: number;
  etch?: [number, number];
  gold?: number;
  expo?: number;
  bloom?: number;
};

const program = (gl: WebGL2RenderingContext, frag: string) => {
  const p = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
  return p;
};

type Target = { fb: WebGLFramebuffer; tex: WebGLTexture; w: number; h: number };

class Stage {
  private gl: WebGL2RenderingContext;
  private main: WebGLProgram;
  private bloom: WebGLProgram;
  private final: WebGLProgram;
  private tex = new Map<string, WebGLTexture>();
  private hdr: Target;
  private half: [Target, Target];
  private wide: [Target, Target];

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("no webgl2");
    gl.getExtension("EXT_color_buffer_float");
    this.gl = gl;
    this.main = program(gl, MAIN);
    this.bloom = program(gl, BLOOM);
    this.final = program(gl, FINAL);
    gl.bindVertexArray(gl.createVertexArray());
    this.hdr = this.target(1080, 1920);
    this.half = [this.target(360, 640), this.target(360, 640)];
    this.wide = [this.target(120, 213), this.target(120, 213)];
  }

  private target(w: number, h: number): Target {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    this.filter(gl.LINEAR, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { fb, tex, w, h };
  }

  private filter(min: number, wrap: number) {
    const gl = this.gl;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  }

  private keep(key: string, make: () => void) {
    const gl = this.gl;
    const hit = this.tex.get(key);
    if (hit) return hit;
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    make();
    this.tex.set(key, t);
    return t;
  }

  private field(key: string, make: () => Field) {
    const gl = this.gl;
    return this.keep(key, () => {
      const f = make();
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, f.w, f.h, 0, gl.RED, gl.FLOAT, f.data);
      this.filter(gl.LINEAR, gl.CLAMP_TO_EDGE);
    });
  }

  private noise() {
    const gl = this.gl;
    return this.keep("noise", () => {
      const f = noiseField();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, f.w, f.h, 0, gl.RGBA, gl.FLOAT, f.data);
      gl.generateMipmap(gl.TEXTURE_2D);
      this.filter(gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT);
    });
  }

  private plate(p: Plate) {
    const gl = this.gl;
    return this.keep(`plate${p.key}`, () => {
      const { ctx, c } = canvas2d(p.w, p.h);
      p.draw(ctx, p.w, p.h);
      const px = ctx.getImageData(0, 0, c.width, c.height);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      this.filter(gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE);
    });
  }

  draw(s: Scene) {
    const gl = this.gl;
    const wordTex = (w: GlassWord) => this.field(`w${JSON.stringify(w)}`, () => wordField(w));
    const faceTex = (w: Face) => this.field(`f${JSON.stringify(w)}`, () => faceField(w));
    const blank: Face = { lines: [] };
    const a = wordTex(s.hero.word);
    const textures: [string, WebGLTexture][] = [
      ["uA", a],
      ["uB", s.hero.to ? wordTex(s.hero.to) : a],
      ["uC", s.second ? wordTex(s.second.word) : a],
      ["uE0", faceTex(s.slabs[0]?.face ?? blank)],
      ["uE1", faceTex(s.slabs[1]?.face ?? blank)],
      ["uPlate", s.plate ? this.plate(s.plate.spec) : this.noise()],
      ["uNoise", this.noise()],
    ];
    gl.useProgram(this.main);
    const u = (n: string) => gl.getUniformLocation(this.main, n);
    textures.forEach(([n, t], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(u(n), i);
    });
    const one = (n: string, v: number) => gl.uniform1f(u(n), v);
    const v3 = (n: string, v: V3) => gl.uniform3f(u(n), ...v);
    const v4 = (n: string, v: V4) => gl.uniform4f(u(n), ...v);
    v3("uCam", s.lens.eye);
    v3("uLens", [s.lens.cx, s.lens.cy, s.lens.f]);
    one("uT", s.t);
    one("uWarm", s.warm);
    one("uSun", s.sun ?? -0.052);
    one("uBody", s.gold ?? 0);
    one("uDim", s.dim);
    one("uSea", s.sea);
    v4("uG0", [...s.hero.at, s.hero.yaw]);
    v4("uG1", s.second ? [...s.second.at, s.second.yaw] : [0, -99, 0, 0]);
    one("uMix", s.hero.to ? (s.hero.mix ?? 0) : 0);
    one("uHeat", s.hero.heat ?? 0);
    gl.uniform2f(u("uSweep"), s.hero.sweep ?? -9, s.second?.sweep ?? -9);
    one("uFog0", s.hero.fog);
    one("uFog1", s.second?.fog ?? 0);
    s.slabs.forEach((b, i) => {
      v4(`uS${i}`, b ? [b.x, b.top, b.front, 1] : [0, 0, 0, 0]);
      v4(`uK${i}`, b ? [b.half, b.depth, b.pale, 0] : [1, 1, 0, 0]);
    });
    v4("uGlow0", [s.glow0.amount, s.red > 0 ? 0.2 : 0.05, 0.07 * (1 - (s.etch?.[0] ?? 1)), 0.07 * (1 - (s.etch?.[1] ?? 1))]);
    v3("uGlowCol0", s.glow0.color);
    v3("uGlowCol1", s.glow1.color);
    v3("uRows1", s.glow1.rows);
    v3("uRowY", [...s.glow1.split, s.redY]);
    v4("uP", s.plate ? [...s.plate.at, 1] : [0, 0, 0, 0]);
    v4("uPs", s.plate ? [...s.plate.size, s.plate.power] : [1, 1, 1, 1]);
    v3("uMist", s.mist);
    v4("uThick", [...(s.hero.body ?? [0.165, 0.062]), ...(s.second?.body ?? [0.165, 0.062])] as V4);
    one("uRed", s.red);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.hdr.fb);
    gl.viewport(0, 0, 1080, 1920);
    gl.enable(gl.SCISSOR_TEST);
    for (let y = 0; y < 1920; y += 240) {
      gl.scissor(0, y, 1080, 240);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.flush();
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.useProgram(this.bloom);
    const b = (n: string) => gl.getUniformLocation(this.bloom, n);
    const pass = (src: Target, dst: Target, dx: number, dy: number, cut: number) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
      gl.viewport(0, 0, dst.w, dst.h);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, src.tex);
      gl.uniform1i(b("uSrc"), 0);
      gl.uniform2f(b("uSize"), dst.w, dst.h);
      gl.uniform2f(b("uDir"), dx, dy);
      gl.uniform1f(b("uCut"), cut);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    pass(this.hdr, this.half[0], 1 / 540, 0, 1.15);
    pass(this.half[0], this.half[1], 0, 1 / 640, 0);
    pass(this.half[1], this.wide[0], 1 / 120, 0, 0);
    pass(this.wide[0], this.wide[1], 0, 1 / 213, 0);
    gl.useProgram(this.final);
    const f = (n: string) => gl.getUniformLocation(this.final, n);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, 1080, 1920);
    [["uSrc", this.hdr], ["uB1", this.half[1]], ["uB2", this.wide[1]]].forEach(([n, t], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, (t as Target).tex);
      gl.uniform1i(f(n as string), i);
    });
    gl.uniform1f(f("uExpo"), s.expo ?? 1.15);
    gl.uniform1f(f("uBloom"), s.bloom ?? 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
    const err = gl.getError();
    if (err) throw new Error(`webgl error ${err}`);
  }
}

export const GlassStage: React.FC<{ scene: Scene }> = ({ scene }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    stage.current ??= new Stage(ref.current);
    stage.current.draw(scene);
  });
  return <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />;
};

export const frameOn = (o: { x: number; eye: number; z: number; ppu: number; dist: number; y: number; at: number; cx?: number }): Lens => {
  const f = o.ppu * o.dist;
  return { eye: [o.x, o.eye, o.z + o.dist], f, cx: o.cx ?? 540, cy: o.at - (o.eye - o.y) * o.ppu };
};

export const mixLens = (a: Lens, b: Lens, k: number): Lens => {
  const n = (x: number, y: number) => x + (y - x) * k;
  return { eye: [n(a.eye[0], b.eye[0]), n(a.eye[1], b.eye[1]), n(a.eye[2], b.eye[2])], f: n(a.f, b.f), cx: n(a.cx, b.cx), cy: n(a.cy, b.cy) };
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const DawnCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1196 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: FONT.display, fontWeight: 620, fontSize: 64, lineHeight: 1.15, letterSpacing: "-0.035em", whiteSpace: "nowrap", color: "#FFFFFF", textShadow: "0 2px 5px rgba(0,0,0,0.75), 0 0 34px rgba(0,0,0,0.75)" }}>
      {cur.words.map((x, i) => {
        const p = tween(f, x.at - 2, x.at + 5, EASE.out);
        return (
          <span key={i} style={{ opacity: p, display: "inline-block", transform: `translateY(${(1 - p) * 12}px)`, marginRight: i < cur.words.length - 1 ? "0.24em" : 0 }}>
            {x.text}
          </span>
        );
      })}
    </div>
  );
};

export const breathe = (f: number, seed: string, amp: number, speed = 0.02) => Math.sin(f * speed + random(seed) * 6.28) * amp;
