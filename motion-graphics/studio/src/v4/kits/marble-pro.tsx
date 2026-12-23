import { useLayoutEffect, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { type JarShape, outerWall, radiusAt } from "./marble-shape";
import { EASE, FONT, tween } from "./premium";

export { BIG_JAR, type JarShape, LITTLE_JAR, radiusAt } from "./marble-shape";

export type V3 = [number, number, number];
export type Quat = [number, number, number, number];

const W = 1080;
const H = 1920;
const BALLS = 512;
const ROWS = 6;
const SEEDS = 120;
const CRUMBS = 260;
const PIECES = SEEDS + CRUMBS;
const ATLAS = 4096;

export type Sheet = { key: string; w: number; h: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void };
export type MarbleStyle = { kind: "eye" | "swirl" | "clear" | "slip"; glass: V3; core: V3; accent: V3; body: number };
export type MarbleLabel = { sheet: Sheet; arc: number };
export type Marble = { at: V3; r: number; q: Quat; style: MarbleStyle; seed?: number; label?: MarbleLabel };
export type JarLabel = { sheet: Sheet; half: number; from: number; to: number };
export type Jar = {
  shape: JarShape;
  at: V3;
  label?: JarLabel;
  hairline?: { amount: number; glint: number };
  crack?: { reach: number; at: [number, number] };
  burst?: number;
  tint?: V3;
};
export type Shelf = { y: number; x: [number, number]; z: [number, number]; thick: number; tone?: V3; drawers?: { width: number; height: number; shift?: number } };
export type Panel = { sheet: Sheet; at: V3; size: V3; kind: "paper" | "brass" | "sign"; yaw?: number; power?: number };
export type LoosePaper = { sheet: Sheet; at: V3; q: Quat; size: [number, number]; curl: number; tear?: -1 | 1 };
export type Light = {
  sun: V3;
  sunColor: V3;
  fill: V3;
  sky: V3;
  outside: number;
  room: V3;
  lamp?: { at: V3; color: V3 };
  exposure: number;
};
export type Cam = { eye: V3; pitch: number; yaw: number; f: number; cx: number; cy: number; focus: number; blur: number };
export type Scene = {
  cam: Cam;
  light: Light;
  shelves: Shelf[];
  jars: Jar[];
  marbles: Marble[];
  panels?: Panel[];
  papers?: LoosePaper[];
  dust?: number;
  bloom?: number;
};

export const LIGHTS = {
  afternoon: { sun: [-0.62, 0.52, -0.6], sunColor: [5.6, 3.1, 1.2], fill: [0.62, 0.56, 0.54], sky: [0.26, 0.19, 0.12], outside: 1, room: [0.026, 0.018, 0.014], exposure: 1 },
  morning: { sun: [-0.5, 0.62, -0.6], sunColor: [5.2, 3.5, 1.9], fill: [0.74, 0.71, 0.70], sky: [0.30, 0.26, 0.20], outside: 1.2, room: [0.032, 0.026, 0.022], exposure: 1.02 },
  alarm: { sun: [-0.62, 0.52, -0.6], sunColor: [1.7, 0.6, 0.3], fill: [0.34, 0.24, 0.24], sky: [0.12, 0.06, 0.05], outside: 0.42, room: [0.03, 0.015, 0.014], exposure: 1 },
} satisfies Record<string, Light>;

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const mixLight = (a: Light, b: Light, k: number): Light => ({
  sun: mix3(a.sun, b.sun, k),
  sunColor: mix3(a.sunColor, b.sunColor, k),
  fill: mix3(a.fill, b.fill, k),
  sky: mix3(a.sky, b.sky, k),
  outside: mix(a.outside, b.outside, k),
  room: mix3(a.room, b.room, k),
  lamp: b.lamp ?? a.lamp,
  exposure: mix(a.exposure, b.exposure, k),
});
export const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  eye: mix3(a.eye, b.eye, k),
  pitch: mix(a.pitch, b.pitch, k),
  yaw: mix(a.yaw, b.yaw, k),
  f: Math.exp(mix(Math.log(a.f), Math.log(b.f), k)),
  cx: mix(a.cx, b.cx, k),
  cy: mix(a.cy, b.cy, k),
  focus: mix(a.focus, b.focus, k),
  blur: mix(a.blur, b.blur, k),
});

export const frameOn = (o: { x?: number; eye: number; z?: number; ppu: number; dist: number; y: number; at: number; cx?: number; blur?: number; focus?: number; aside?: number }): Cam => {
  const f = o.ppu * o.dist;
  const aside = o.aside ?? 0;
  return { eye: [(o.x ?? 0) + aside, o.eye, (o.z ?? 0) + o.dist], pitch: 0, yaw: 0, f, cx: (o.cx ?? 540) + aside * o.ppu, cy: o.at - (o.eye - o.y) * o.ppu, focus: o.focus ?? o.dist, blur: o.blur ?? 0.02 };
};

const eye = (glass: V3, core: V3, accent: V3, body = 1): MarbleStyle => ({ kind: "eye", glass, core, accent, body });
const swirl = (glass: V3, core: V3, accent: V3, body = 1): MarbleStyle => ({ kind: "swirl", glass, core, accent, body });

export const MARBLES = {
  blue: [
    swirl([0.5, 0.72, 0.95], [0.012, 0.075, 0.42], [0.3, 0.62, 0.98]),
    eye([0.62, 0.84, 0.97], [0.02, 0.16, 0.72], [0.8, 0.92, 1]),
    swirl([0.6, 0.86, 0.95], [0.02, 0.2, 0.42], [0.55, 0.85, 0.95]),
    eye([0.4, 0.66, 0.96], [0.9, 0.95, 1], [0.03, 0.16, 0.7]),
    swirl([0.4, 0.6, 0.95], [0.02, 0.035, 0.24], [0.12, 0.33, 0.85]),
  ],
  red: [
    swirl([0.96, 0.14, 0.14], [0.66, 0.004, 0.010], [0.95, 0.09, 0.05]),
    swirl([0.96, 0.14, 0.14], [0.60, 0.003, 0.012], [1, 0.70, 0.60]),
    eye([0.97, 0.20, 0.17], [0.80, 0.006, 0.010], [1, 0.42, 0.25]),
    swirl([0.96, 0.12, 0.12], [0.80, 0.008, 0.012], [0.34, 0.0, 0.01]),
  ],
  hero: swirl([0.35, 0.55, 0.95], [0.012, 0.05, 0.34], [0.1, 0.3, 0.86], 1.5),
  slip: { kind: "slip", glass: [0.93, 0.97, 0.96], core: [1, 0.8, 0.4], accent: [1, 1, 1], body: 1 } as MarbleStyle,
};

export type Clip = { fps: number; length: number; scale: number; r: number[]; born: number[]; spans: number[][]; data: string; from?: number };
export type Body = { at: V3; q: Quat; r: number; on: boolean };

export const playClip = (clip: Clip) => {
  const raw = atob(clip.data);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const v = new Int16Array(bytes.buffer);
  let offset = 0;
  const starts = clip.spans.map(([a, b]) => {
    const s = offset;
    offset += (b! - a! + 1) * 7;
    return s;
  });
  return (seconds: number): Body[] => {
    const s = Math.max(0, seconds * clip.fps);
    return clip.spans.map(([a, b], i) => {
      const k = Math.max(a!, Math.min(b!, s));
      const lo = Math.min(b! - 1 < a! ? a! : b! - 1, Math.floor(k));
      const hi = Math.min(b!, lo + 1);
      const u = k - lo;
      const p = starts[i]! + (lo - a!) * 7;
      const n = starts[i]! + (hi - a!) * 7;
      const at = [0, 1, 2].map((c) => mix(v[p + c]!, v[n + c]!, u) / clip.scale) as V3;
      const flip = v[p + 3]! * v[n + 3]! + v[p + 4]! * v[n + 4]! + v[p + 5]! * v[n + 5]! + v[p + 6]! * v[n + 6]! < 0 ? -1 : 1;
      const q = [3, 4, 5, 6].map((c) => mix(v[p + c]!, v[n + c]! * flip, u)) as Quat;
      const l = Math.hypot(...q) || 1;
      return { at, q: q.map((x) => x / l) as Quat, r: clip.r[i]!, on: clip.born[i] === 0 || s >= a! };
    });
  };
};

export const qMul = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const turn = (axis: V3, angle: number): Quat => {
  const l = Math.hypot(...axis) || 1;
  const s = Math.sin(angle / 2) / l;
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
};

const COMMON = `
precision highp float;
precision highp int;
uniform vec3 uEye, uSun, uSunCol, uFill, uSky, uRoom, uLampAt, uLampCol;
uniform float uOutside, uT, uSeed;
uniform mat3 uBasis;
uniform vec3 uLens;
uniform mat4 uVP;
uniform sampler2D uBalls, uNoise, uGarden, uEnv, uAtlas;
uniform int uCount;
uniform vec4 uJars[6];
uniform vec4 uJarB[6];
uniform int uJarCount;
const float PANE = 3.0;
const vec3 KEY = vec3(-0.46, 0.50, 0.73);
float sq(float x){ return x * x; }
vec4 nz(vec2 p){ return texture(uNoise, p); }
vec4 nl(vec2 p, float l){ return textureLod(uNoise, p, l); }
vec4 ball(int i){ return texelFetch(uBalls, ivec2(i, 0), 0); }
vec4 row(int i, int r){ return texelFetch(uBalls, ivec2(i, r), 0); }
vec3 spin(vec4 q, vec3 v){ return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float bars(vec2 p, float e){
  vec2 v = abs(vec2(p.x + 1.22, p.x - 1.42)) - 0.055;
  float a = min(v.x, v.y);
  vec2 h = abs(vec2(p.y - 1.30, p.y - 3.65)) - 0.055;
  a = min(a, min(h.x, h.y));
  float frame = min(min(p.x + 4.1, 4.1 - p.x), min(p.y + 0.92, 6.2 - p.y));
  return smoothstep(-e, e, a) * smoothstep(-e, e, frame);
}

vec3 garden(vec2 s, float lod){
  vec2 uv = s * vec2(1.25, 1.25) + vec2(0.5, 0.44);
  uv += (nl(uv * 0.12 + uT * 0.0022, 1.0).xy - 0.5) * 0.016;
  vec3 c = textureLod(uGarden, uv, lod).rgb;
  c = pow(c, vec3(2.35)) * 1.18;
  float up = smoothstep(-0.30, 0.42, s.y);
  c *= mix(vec3(0.62, 0.74, 0.50), vec3(1.9, 1.52, 1.10), up);
  vec2 g = uSun.xy / max(-uSun.z, 0.05) * vec2(0.27, 0.30);
  float d = length((s - g) * vec2(1.0, 0.85));
  c += vec3(1.5, 0.84, 0.34) * (0.95 * exp(-d * 6.5) + 1.1 * exp(-d * d * 90.0));
  return c * uOutside;
}

vec3 windowView(vec3 ro, vec3 rd, float e, float lod){
  if (rd.z > -0.02) return uRoom;
  float t = (-PANE - ro.z) / rd.z;
  vec3 p = ro + rd * t;
  vec2 s = rd.xy / -rd.z;
  float open = bars(p.xy, e);
  vec3 c = garden(s + ro.xy * 0.012, lod);
  float lit = 0.5 + 0.5 * smoothstep(3.0, -4.0, p.x);
  float board = abs(fract(p.x * 1.35 + 0.2) - 0.5);
  float groove = smoothstep(0.485, 0.46, board);
  float bead = 1.0 + 0.5 * smoothstep(0.44, 0.47, board) * groove;
  float fallen = smoothstep(-0.9, -4.5, p.y);
  vec3 wall = (uRoom * 0.7 + uFill * vec3(0.036, 0.024, 0.017) * lit) * mix(0.25, bead, groove) * mix(1.25, 0.5, fallen);
  vec3 wood = uFill * vec3(0.060, 0.042, 0.030) + uSunCol * vec3(0.018, 0.012, 0.007);
  float inFrame = step(-0.98, p.y) * step(abs(p.x), 4.2);
  float sill = smoothstep(0.05, 0.0, abs(p.y + 0.96));
  vec3 solid = mix(wall, wood, inFrame) + sill * uSunCol * 0.05;
  if (uLampCol.r + uLampCol.g + uLampCol.b > 0.0) {
    vec3 v = uLampAt - p; float d2 = dot(v, v);
    solid += uLampCol * vec3(0.16, 0.12, 0.10) * max(v.z, 0.3) / (d2 * sqrt(d2) + 0.4) * 2.4;
  }
  return mix(solid, c, open);
}

vec3 envDirect(vec3 d){
  vec3 c = uRoom * (1.0 + 0.8 * d.y);
  if (d.z < -0.02) c = windowView(vec3(0.0, 1.0, 0.0), d, 0.035, 1.0);
  if (d.z > 0.0) {
    vec2 s = d.xy / max(d.z, 0.02);
    float b1 = smoothstep(0.05, 0.0, abs(s.x + 0.95) - 0.42) * smoothstep(0.05, 0.0, abs(s.y - 1.35) - 0.40);
    float m = smoothstep(0.0, 0.03, abs(s.y - 1.35) - 0.03) * smoothstep(0.0, 0.03, abs(s.x + 0.95) - 0.03);
    c += uFill * vec3(1.0, 0.97, 0.94) * 3.4 * b1 * m;
    c += uFill * 0.10 * smoothstep(-0.2, 1.0, d.y);
  }
  float az = atan(d.x, d.z);
  float el = d.y / max(length(d.xz), 0.01);
  float side = smoothstep(0.03, 0.0, abs(az + 1.76) - 0.13) * smoothstep(0.05, 0.0, abs(el - 0.55) - 0.75);
  side *= smoothstep(0.0, 0.02, abs(el - 0.5) - 0.02);
  float far_ = smoothstep(0.10, 0.0, abs(az - 1.86) - 0.05) * smoothstep(0.2, 0.0, abs(el - 0.4) - 0.7);
  c += uFill * vec3(1.0, 0.95, 0.88) * (5.0 * side + 1.3 * far_);
  vec3 wood = vec3(0.20, 0.10, 0.045) * (uFill * 0.35 + uSunCol * 0.20 * smoothstep(0.5, -0.8, d.z)) + uRoom * 0.5;
  c = mix(c, wood, smoothstep(0.02, -0.12, d.y) * (1.0 - 0.6 * smoothstep(-0.3, 0.0, d.y) * step(d.z, 0.0)));
  float s = max(dot(d, normalize(uSun)), 0.0);
  c += uSunCol * (smoothstep(0.9975, 0.9990, s) * 14.0 + pow(s, 220.0) * 0.7);
  vec3 ld = uLampAt - vec3(0.0, 0.5, 0.0);
  c += uLampCol * pow(max(dot(d, normalize(ld)), 0.0), 8.0) * 0.8;
  return c;
}

vec3 env(vec3 d, float lod){
  vec2 uv = vec2(atan(d.x, -d.z) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5);
  return textureLod(uEnv, uv, lod).rgb;
}

float gobo(vec3 p, float e){
  float t = (-PANE - p.z) / uSun.z;
  vec2 q = p.xy + uSun.xy * t;
  float b = bars(q, e);
  float leaf = smoothstep(0.30, 0.62, nl(q * vec2(0.055, 0.06) + vec2(uT * 0.0016, 0.0), 1.0).x * 0.7 + nl(q * 0.14 + 0.3 + vec2(-uT * 0.0025, 0.0), 1.5).y * 0.45);
  return b * mix(0.42, 1.0, leaf);
}

float jarEdge(vec4 j, vec4 k, float y){
  float neckY = k.y - k.w, bodyY = neckY - k.z;
  float u = clamp((y - bodyY) / max(k.z, 0.001), 0.0, 1.0);
  return mix(j.w, k.x, u * u * (3.0 - 2.0 * u));
}

vec4 sunAt(vec3 p, int skip, bool floorLight){
  vec3 L = normalize(uSun);
  vec3 T = vec3(1.0), C = vec3(0.0);
  for (int j = 0; j < uCount; j++) {
    if (j == skip) continue;
    vec4 b = ball(j);
    vec3 v = b.xyz - p;
    float s = dot(v, L);
    if (s < -b.w * 0.5) continue;
    float rho = length(v - L * s) / b.w;
    if (rho > 1.35) continue;
    vec3 g = row(j, 2).rgb;
    float k = s / b.w;
    vec3 tint = mix(g * g * g, vec3(dot(g, vec3(0.3))), 0.10);
    float soft = 0.03 + 0.02 * k;
    T *= mix(tint * 0.62 + 0.03, vec3(1.0), smoothstep(1.0 - soft, 1.0 + soft, rho));
    if (floorLight) {
      float rb = abs(1.0 - k / 2.1) + 0.10 + 0.02 * k;
      float core = smoothstep(rb * 1.15, rb * 0.55, rho) / (rb * rb * 5.0 + 0.24);
      float rim = exp(-sq((rho - rb * 0.92) / 0.09)) * 0.7;
      C += g * g * (core + rim) * exp(-k * 0.10) * 1.25;
    }
  }
  if (floorLight) {
    for (int j = 0; j < uJarCount; j++) {
      vec4 a = uJars[j], k = uJarB[j];
      vec2 h = normalize(L.xz);
      vec2 v = a.xz - p.xz;
      float s = dot(v, h);
      if (s < -a.w) continue;
      float side = v.x * h.y - v.y * h.x;
      float rise = L.y / length(L.xz);
      float y = p.y - a.y + s * rise;
      if (y < -0.3 || y > k.y + 0.4 || p.y < a.y - 0.05) continue;
      float r = jarEdge(a, k, y);
      float u = abs(side) / r;
      float inside = smoothstep(1.02, 0.98, u) * smoothstep(k.y + 0.02, k.y - 0.02, y);
      float wall = exp(-sq((u - 0.955) / 0.030));
      float line = exp(-sq((u - 0.88) / 0.018)) + 0.8 * exp(-sq((u - 1.025) / 0.012));
      float neck = exp(-sq((y - k.y + 0.05) / 0.035)) * inside;
      T *= mix(1.0, 0.84, inside) * (1.0 - 0.62 * wall * smoothstep(k.y + 0.02, k.y - 0.02, y)) * (1.0 - 0.5 * neck);
      float web = pow(1.0 - abs(nl(vec2(side * 0.23, y * 0.09) + 0.2, 0.0).x - 0.5) * 2.0, 9.0);
      C += vec3(1.0, 0.95, 0.86) * (line * 0.62 * step(y, k.y) + web * inside * 0.42) * smoothstep(-0.2, 0.3, y) ;
    }
  }
  float shade = dot(T, vec3(0.333));
  vec3 r = T + C * (0.45 + 0.75 * shade);
  return vec4(r, shade);
}

float occlude(vec3 p, vec3 n, int skip){
  float ao = 1.0;
  for (int j = 0; j < uCount; j++) {
    if (j == skip) continue;
    vec4 b = ball(j);
    vec3 v = b.xyz - p;
    float d2 = dot(v, v);
    if (d2 > b.w * b.w * 26.0) continue;
    float d = sqrt(d2);
    ao *= 1.0 - clamp(dot(n, v) / d * 0.8 + 0.2, 0.0, 1.0) * min(b.w * b.w / d2, 1.0) * 0.92;
  }
  return ao;
}

vec3 lampOn(vec3 p, vec3 n, float wrap){
  vec3 v = uLampAt - p;
  float d2 = dot(v, v);
  return uLampCol * max((dot(n, v / sqrt(d2)) + wrap) / (1.0 + wrap), 0.0) / (d2 + 0.25);
}

int nearest(vec3 ro, vec3 rd, int skip, out float t){
  t = 1e5; int id = -1;
  for (int j = 0; j < uCount; j++) {
    if (j == skip) continue;
    vec4 b = ball(j);
    vec3 v = b.xyz - ro;
    float s = dot(v, rd);
    if (s < 0.0) continue;
    float h2 = b.w * b.w - (dot(v, v) - s * s);
    if (h2 <= 0.0) continue;
    float q = s - sqrt(h2);
    if (q > -0.001 && q < t) { t = q; id = j; }
  }
  return id;
}

vec3 glance(int j, vec3 p, vec3 rd){
  vec4 b = ball(j);
  vec4 g = row(j, 2), c = row(j, 3), a = row(j, 4);
  vec3 n = (p - b.xyz) / b.w;
  vec3 L = normalize(uSun);
  float band = 0.5 + 0.5 * sin(dot(spin(row(j, 1) * vec4(-1.0, -1.0, -1.0, 1.0), n), vec3(3.0, 7.0, 2.0)) + a.w * 6.0);
  vec3 col = mix(c.rgb, a.rgb, band * 0.45);
  float back = max(dot(n, L) * 0.5 + 0.5, 0.0);
  float glow = pow(max(dot(n, -L), 0.0), 3.0);
  vec3 lit = uFill * (0.28 + 0.4 * max(dot(n, KEY), 0.0)) + uSky * 0.6 + uSunCol * (0.14 * back + 0.28 * glow) + lampOn(p, n, 0.4);
  vec3 o = col * lit;
  float dens = g.w < 0.5 ? 0.45 : g.w < 1.5 ? 0.9 : 0.12;
  o = mix(env(refract(rd, n, 0.9), 2.0) * g.rgb * g.rgb * 0.7, o, dens);
  float f = 0.04 + 0.96 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0);
  return mix(o, env(reflect(rd, n), 1.0), f);
}

vec3 look(vec3 ro, vec3 rd, int skip, float lod){
  float t;
  int j = nearest(ro, rd, skip, t);
  if (j < 0) return env(rd, lod);
  return glance(j, ro + rd * t, rd);
}

vec3 rayAt(vec2 px){ return normalize(uBasis * vec3((px.x - uLens.y) / uLens.x, (uLens.z - px.y) / uLens.x, -1.0)); }
`;

const HEAD = `#version 300 es
`;
const SCREEN_VERT = `#version 300 es
precision highp float;
in vec3 position;
void main(){ gl_Position = vec4(position.xy, 0.9999995, 1.0); }`;

const ENV_FRAG = `${HEAD}${COMMON}
out vec4 o;
void main(){
  vec2 uv = gl_FragCoord.xy / vec2(1024.0, 512.0);
  float a = (uv.x - 0.5) * 6.2831853, b = (uv.y - 0.5) * 3.14159265;
  o = vec4(min(envDirect(vec3(sin(a) * cos(b), sin(b), -cos(a) * cos(b))), 40.0), 1.0);
}`;

const BACK_FRAG = `${HEAD}${COMMON}
out vec4 o;
void main(){
  vec3 rd = rayAt(vec2(gl_FragCoord.x, 1920.0 - gl_FragCoord.y));
  o = vec4(windowView(uEye, rd, 0.075, 0.0), 1.0);
}`;

const MESH_VERT = `${HEAD}${COMMON}
in vec3 position;
in vec3 normal;
in vec2 uv;
uniform mat4 modelMatrix;
out vec3 vP; out vec3 vN; out vec2 vUv; out vec3 vL;
void main(){
  vec4 p = modelMatrix * vec4(position, 1.0);
  vP = p.xyz; vL = position; vUv = uv;
  vN = mat3(modelMatrix) * normal;
  gl_Position = uVP * p;
}`;

const SHELF_FRAG = `${HEAD}${COMMON}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL;
out vec4 o;
uniform vec4 uSlab;
uniform vec4 uSlabZ;
uniform vec3 uTone;
uniform vec4 uDrawer;
vec3 woodAt(vec2 g, float seed, out float h){
  float w1 = nz(vec2(g.x * 0.020, g.y * 0.13) + seed).x;
  float w2 = nz(vec2(g.x * 0.055, g.y * 0.42) + seed * 1.7).y;
  float y = g.y * 2.6 + w1 * 5.0 + w2 * 0.9;
  float ring = 0.5 + 0.5 * sin(y * 6.2831);
  ring = pow(ring, 1.8);
  float fine = nz(vec2(g.x * 0.07, g.y * 1.9) + seed).z;
  float fine2 = nz(vec2(g.x * 0.50, g.y * 4.6) + seed).w;
  float pore = smoothstep(0.62, 0.80, nz(vec2(g.x * 0.62, g.y * 6.0) + seed * 2.3).x);
  float blot = nz(g * vec2(0.03, 0.09) + seed * 0.7).w;
  float v = 0.34 + 0.30 * ring + 0.42 * (fine - 0.5) + 0.34 * (fine2 - 0.5) + 0.35 * (blot - 0.5);
  vec3 c = mix(vec3(0.110, 0.046, 0.018), vec3(0.400, 0.205, 0.086), clamp(v, 0.0, 1.0));
  c *= 1.0 - 0.38 * pore;
  h = ring * 0.5 + fine * 0.6 + fine2 * 0.35 - pore * 0.6;
  return c;
}
void main(){
  vec3 n = normalize(vN);
  vec3 rd = normalize(vP - uEye);
  bool top = n.y > 0.5, front = n.z > 0.5, end = abs(n.x) > 0.5;
  vec2 g = top || n.y < -0.5 ? vec2(vP.x, vP.z) : front ? vec2(vP.x, vP.y - uSlab.y + 3.0) : vec2(vP.z * 6.0, vP.y * 2.0);
  float plank = top ? step(-0.34, vP.z) : 0.0;
  float seed = uSlabZ.w + plank * 0.37 + (front ? 0.21 : 0.0);
  float h, hx, hy;
  vec3 alb = woodAt(g, seed, h) * uTone;
  float e = 0.006;
  woodAt(g + vec2(e, 0.0), seed, hx);
  woodAt(g + vec2(0.0, e), seed, hy);
  vec2 gr = clamp(vec2(hx - h, hy - h) / e * 0.0040, -0.35, 0.35);
  vec3 bn = top ? normalize(vec3(-gr.x, 1.0, -gr.y)) : front ? normalize(vec3(-gr.x, -gr.y, 1.0)) : n;
  float seam = top ? smoothstep(0.011, 0.002, abs(vP.z + 0.34)) : 0.0;
  alb *= 1.0 - 0.85 * seam;
  float knob = 0.0;
  vec3 kn = vec3(0.0, 0.0, 1.0);
  if (front && uDrawer.x > 0.0) {
    vec2 c = vec2(vP.x + uDrawer.z, uSlab.y - vP.y);
    vec2 id = floor(c / uDrawer.xy);
    vec2 u = c - (id + 0.5) * uDrawer.xy;
    vec2 q = abs(u) - uDrawer.xy * 0.5 + 0.020;
    float d = max(q.x, q.y);
    float gap = smoothstep(0.0, 0.010, d);
    alb *= 0.82 + 0.30 * hash(id + 3.0);
    alb = mix(alb, alb * 0.06, gap);
    vec2 i2 = abs(u) - uDrawer.xy * 0.5 + 0.16;
    float di = max(i2.x, i2.y);
    float bev = smoothstep(0.0, 0.008, di) * smoothstep(0.034, 0.026, di);
    vec2 dir = i2.x > i2.y ? vec2(sign(u.x), 0.0) : vec2(0.0, -sign(u.y));
    bn = normalize(bn + vec3(dir * -0.9, 0.0) * bev);
    float edge = smoothstep(-0.022, -0.004, d) * (1.0 - gap);
    vec2 de = q.x > q.y ? vec2(sign(u.x), 0.0) : vec2(0.0, -sign(u.y));
    bn = normalize(bn + vec3(de * 0.9, 0.0) * edge);
    float kr = length(u) / 0.085;
    float ks = length(u - vec2(0.05, 0.075)) / 0.115;
    alb *= mix(0.30, 1.0, smoothstep(0.55, 1.25, ks));
    knob = smoothstep(1.02, 0.97, kr);
    kn = normalize(vec3(u.x, -u.y, 0.085 * sqrt(max(1.0 - kr * kr, 0.02))));
  }
  vec3 L = normalize(uSun);
  float ao = occlude(vP, n, -1);
  float jarAo = 1.0;
  for (int j = 0; j < uJarCount; j++) {
    vec4 a = uJars[j];
    if (abs(vP.y - a.y) > 0.2) continue;
    float d = length(vP.xz - a.xz) - a.w * 0.93;
    jarAo *= 1.0 - 0.55 * exp(-max(d, 0.0) / (0.10 * a.w + 0.02)) * (top ? 1.0 : 0.3);
  }
  vec3 col = vec3(0.0);
  vec3 amb = uFill * (0.10 + 0.36 * max(dot(bn, KEY), 0.0)) + uSky * (0.18 + 0.62 * max(bn.y, 0.0)) + uRoom;
  if (n.y < -0.5) amb = uFill * 0.05 + uSunCol * 0.018;
  col += alb * amb * ao * jarAo;
  float ndl = max(dot(bn, L), 0.0);
  if (ndl > 0.0 && top) {
    vec4 s = sunAt(vP + n * 0.001, -1, true);
    col += alb * uSunCol * ndl * gobo(vP, 0.05) * s.rgb;
  }
  col += alb * lampOn(vP, bn, 0.1) * 1.6;
  vec3 r = reflect(rd, normalize(mix(n, bn, 0.75)));
  float f = 0.035 + 0.50 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0);
  vec3 sheen = env(r, 4.2);
  if (top) {
    float t; int j = nearest(vP + n * 0.002, reflect(rd, normalize(mix(n, bn, 0.12))), -1, t);
    if (j >= 0) sheen = mix(sheen, glance(j, vP + reflect(rd, n) * t, rd) , exp(-t * 0.9) * 0.85);
  }
  col += sheen * f * mix(0.45, 1.0, clamp(h, 0.0, 1.0)) * (1.0 - seam) * mix(1.0, ao, 0.6);
  float lip = front ? smoothstep(0.030, 0.0, uSlab.y - vP.y) : top ? smoothstep(0.022, 0.0, uSlabZ.y - vP.z) : 0.0;
  col += lip * (uSunCol * vec3(0.17, 0.12, 0.08) * gobo(vec3(vP.x, uSlab.y, uSlabZ.y), 0.08) + uFill * 0.05) * (0.5 + 0.7 * h);
  if (front) col *= mix(0.62, 1.0, smoothstep(uSlab.y - uSlab.z, uSlab.y - uSlab.z * 0.25, vP.y));
  if (knob > 0.0) {
    vec3 kr = env(reflect(rd, kn), 1.5) * 1.2 + uFill * (0.03 + 0.95 * pow(max(dot(kn, KEY), 0.0), 3.0)) * mix(0.35, 1.0, kn.z);
    col = mix(col, vec3(0.86, 0.55, 0.22) * kr, knob);
  }
  o = vec4(col, 1.0);
}`;

const BALL_VERT = `${HEAD}${COMMON}
in vec3 position;
flat out int vId;
out vec3 vW;
void main(){
  vId = gl_InstanceID;
  vec4 b = ball(vId);
  vec3 v = b.xyz - uEye;
  float d = max(length(v), b.w * 1.02);
  v /= length(v);
  vec3 x = normalize(cross(v, vec3(0.0, 1.0, 0.0001)));
  vec3 y = cross(x, v);
  float s = b.w * d / sqrt(max(d * d - b.w * b.w, 1e-5)) * 1.01;
  vW = b.xyz + (x * position.x + y * position.y) * s;
  gl_Position = uVP * vec4(vW, 1.0);
}`;

const BALL_FRAG = `${HEAD}${COMMON}
flat in int vId;
in vec3 vW;
out vec4 o;

float dither(){ return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + uSeed); }

vec2 fbm(vec3 q){
  vec4 a = nl(q.xy * 0.16 + q.z * 0.071, 0.5), b = nl(q.zy * 0.17 + q.x * 0.053 + 0.4, 0.5);
  return vec2(a.x + b.y, a.z + b.w) * 0.5;
}

void vanes(vec3 q, vec4 c, vec4 a, out vec3 col, out float d){
  float rr = length(q.xz), rad = length(q);
  float an = atan(q.z, q.x) + q.y * 2.1 + a.w * 6.28;
  float w = fbm(q * 1.4 + a.w).x - 0.5;
  float v = abs(sin(an * 1.5 + w * 1.6));
  float th = 0.085 / (rr + 0.09);
  float env_ = smoothstep(0.80, 0.60, rad) * smoothstep(0.86, 0.5, abs(q.y));
  d = smoothstep(th, th * 0.25, v) * env_ * 15.0;
  float outer = smoothstep(0.30, 0.52, rr + w * 0.2);
  col = mix(c.rgb, a.rgb, outer);
}

void swirls(vec3 q, vec4 c, vec4 a, out vec3 col, out float d){
  float rad = length(q);
  vec3 u = q * 0.9 + a.w * 3.0;
  float f = nl(u.xy * 0.15 + u.z * 0.07, 3.0).x + nl(u.zy * 0.16 + u.x * 0.05 + 0.4, 3.0).y - 1.0;
  float g = nl(u.xz * 0.30 + u.y * 0.11, 2.2).z - 0.5;
  float an = atan(q.z, q.x);
  float s = q.y * 1.5 + f * 2.6 + g * 0.8 + sin(an + a.w * 6.0 + q.y * 2.4) * 0.42;
  float w1 = 0.5 + 0.5 * sin(s * 7.0);
  float w2 = 0.5 + 0.5 * sin(s * 19.0 + g * 5.0);
  float ribbon = smoothstep(0.70, 0.80, w1);
  float inner = smoothstep(0.90, 0.95, w1);
  float hair = smoothstep(0.86, 0.95, w2) * smoothstep(0.25, 0.5, w1) * 0.55;
  col = mix(c.rgb, a.rgb, clamp(ribbon * 0.72 + hair, 0.0, 1.0));
  col = mix(col, mix(a.rgb, vec3(1.0), 0.45), inner * (c.w > 1.2 ? 0.16 : 0.55));
  col *= 0.80 + 0.40 * smoothstep(-0.5, 0.5, f * 2.0 + g);
  float edge = c.w > 1.2 ? 0.84 : 0.93;
  float shell = smoothstep(edge, edge - 0.10, rad);
  float gap = smoothstep(0.10, 0.02, w1) * step(c.w, 1.2);
  d = shell * mix(1.0, 0.16, gap) * 14.0 * c.w;
}

float focusSun(vec3 q, vec3 l){
  float a = dot(q, -l);
  vec3 pr = q + l * a;
  float w = mix(0.80, 0.20, smoothstep(-0.3, 0.95, a));
  return 0.42 + 2.9 * exp(-dot(pr, pr) / (w * w)) * smoothstep(-0.25, 0.85, a);
}

vec4 ink(vec3 q, vec4 rect, float arc, float aspect){
  vec2 uv = vec2(atan(q.x, q.z) / arc, asin(clamp(q.y, -1.0, 1.0)) / arc * aspect) + 0.5;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(0.0);
  vec2 g = rect.xy + vec2(uv.x, 1.0 - uv.y) * rect.zw;
  float l = max(0.0, log2(length(vec2(dFdx(uv.x), dFdy(uv.y))) * rect.z * 4096.0) - 0.6);
  return textureLod(uAtlas, g, min(l, 5.0));
}

void main(){
  vec3 rd = normalize(vW - uEye);
  vec4 b = ball(vId);
  vec3 v = b.xyz - uEye;
  float s = dot(v, rd);
  float h2 = b.w * b.w - (dot(v, v) - s * s);
  if (h2 <= 0.0) discard;
  vec3 p = uEye + rd * (s - sqrt(h2));
  vec4 clip = uVP * vec4(p, 1.0);
  gl_FragDepth = clip.z / clip.w * 0.5 + 0.5;
  vec3 n = (p - b.xyz) / b.w;
  vec4 q = row(vId, 1), g = row(vId, 2), c = row(vId, 3), a = row(vId, 4), rect = row(vId, 5);
  vec4 qi = q * vec4(-1.0, -1.0, -1.0, 1.0);
  float arc = floor(rect.w) * 0.01;
  vec4 box = vec4(rect.xyz, fract(rect.w));
  float aspect = box.w > 0.0 ? box.z * 2.0 / box.w : 1.0;
  int kind = int(g.w + 0.5);
  vec3 L = normalize(uSun);
  vec3 probe = b.xyz + L * b.w * 0.75 + (p - b.xyz) * 0.55;
  vec4 sh = sunAt(probe, vId, false);
  float open = occlude(p, n, vId);
  float openBack = occlude(b.xyz + L * b.w, L, vId);
  vec3 sun = uSunCol * sh.rgb * gobo(b.xyz, 0.10);
  vec3 amb = uFill * (0.16 + 0.62 * max(dot(n, KEY), 0.0)) * mix(0.10, 1.0, open) + uSky * (0.55 + 0.5 * n.y) * mix(0.12, 1.0, open);
  vec3 lamp = lampOn(p, n, 0.5);

  vec3 d1 = refract(rd, n, 1.0 / 1.5);
  float len = -2.0 * dot(d1, n);
  vec3 lo = spin(qi, n), ld = spin(qi, d1), ll = spin(qi, L);
  vec3 absorb = -log(clamp(g.rgb, 0.02, 0.995)) * 0.55;
  vec3 tr = vec3(1.0), acc = vec3(0.0);
  float dt = len / 16.0, di = dither();
  if (kind < 3) {
    for (int i = 0; i < 16; i++) {
      vec3 x = lo + ld * (float(i) + di) * dt;
      vec3 col; float dens;
      if (kind == 0) vanes(x, c, a, col, dens);
      else if (kind == 1) swirls(x, c, a, col, dens);
      else { col = vec3(1.0); dens = smoothstep(0.80, 0.86, nl(x.xy * 0.8 + x.z * 0.37 + a.w, 0.0).x) * 3.0; }
      float k = 1.0 - exp(-dens * dt);
      vec3 li = sun * focusSun(x, ll) * 0.30 + amb * 1.05 + lamp * 1.4;
      acc += tr * k * col * li;
      acc += tr * g.rgb * g.rgb * sun * focusSun(x, ll) * 0.014 * dt * 8.0;
      tr *= (1.0 - k) * exp(-absorb * dt);
      if (tr.g + tr.r + tr.b < 0.01) break;
    }
  } else {
    float ts = -lo.z / ld.z;
    vec3 x = lo + ld * ts;
    vec2 half_ = vec2(0.70, 0.70 / aspect);
    x.x -= 0.0;
    if (ts > 0.0 && ts < len && all(lessThan(abs(x.xy), half_))) {
      vec2 uv = x.xy / half_ * 0.5 + 0.5;
      float back = step(0.0, ld.z);
      vec3 pc = textureLod(uAtlas, box.xy + vec2(uv.x, 1.0 - uv.y) * box.zw, 0.0).rgb;
      pc = mix(pow(pc, vec3(2.4)), vec3(0.72, 0.66, 0.55), back);
      vec3 pn = spin(q, vec3(0.0, 0.0, back > 0.5 ? -1.0 : 1.0));
      acc = pc * (uFill * (0.62 + 0.75 * max(dot(pn, KEY), 0.0)) + sun * 0.10 + uSky * 0.4 + lamp);
      tr = vec3(0.0);
    }
    float wisp = 0.0;
    for (int i = 0; i < 12; i++) {
      vec3 y = lo + ld * (float(i) + di) * len / 12.0;
      float an = atan(y.y, y.x) + y.z * 2.6 + 0.6;
      float rr = length(y.xy);
      wisp += smoothstep(0.10, 0.0, abs(rr - 0.86 - 0.02 * sin(an * 3.0))) * smoothstep(0.35, 0.0, abs(sin(an))) * smoothstep(0.7, 0.2, abs(y.z)) * len / 12.0;
    }
    acc += c.rgb * (sun * 0.35 + amb) * min(wisp * 2.2, 1.0) * 0.8;
    tr *= 1.0 - min(wisp, 1.0) * 0.6;
    tr *= exp(-absorb * len);
    acc += sun * 0.02 * focusSun(lo + ld * len * 0.9, ll);
  }
  vec3 p2 = p + d1 * len * b.w;
  vec3 n2 = (p2 - b.xyz) / b.w;
  vec3 d2 = refract(d1, -n2, 1.5);
  if (tr.r + tr.g + tr.b > 0.015) {
    vec3 far = look(p2 + n2 * 0.0005, d2, vId, 1.0);
    if (rect.z > 0.0 && kind != 3) far *= 1.0 - 0.85 * ink(spin(qi, n2), box, arc, aspect).a;
    acc += tr * far * 0.95;
  }
  vec3 r = reflect(rd, n);
  float f = 0.04 + 0.96 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0);
  vec3 mir = look(p + n * 0.0005, r, vId, 0.6);
  vec3 col = acc;
  if (rect.z > 0.0 && kind != 3) {
    vec3 lc = spin(qi, n);
    vec4 t = ink(lc, box, arc, aspect);
    vec4 t2 = ink(normalize(lc + spin(qi, KEY) * 0.012), box, arc, aspect);
    vec3 paint = vec3(0.93, 0.90, 0.84) * (uFill * (0.42 + 0.95 * max(dot(n, KEY), 0.0)) * mix(0.4, 1.0, open) + uSky * 0.45 + sun * 0.05 + mix(lamp, vec3(max(lamp.r, max(lamp.g, lamp.b))), 0.5) * 1.5);
    col *= 1.0 - 0.45 * t2.a * (1.0 - t.a);
    col = mix(col, paint, t.a);
  }
  col = mix(col, mir, f * mix(0.55, 1.0, open));
  o = vec4(min(col, 24.0), 1.0);
}`;

const GLASS = `
uniform sampler2D uCopy;
vec3 behind(vec3 p, float lod){
  vec4 c = uVP * vec4(p, 1.0);
  vec2 uv = c.xy / max(c.w, 0.01) * 0.5 + 0.5;
  uv = clamp(uv, 0.002, 0.998);
  return textureLod(uCopy, uv, lod).rgb;
}
`;

const JAR_FRAG = `${HEAD}${COMMON}${GLASS}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL;
out vec4 o;
uniform vec4 uAt;
uniform vec4 uForm;
uniform vec4 uCrack;
uniform vec4 uHair;
uniform vec3 uTint;
uniform vec2 uSeeds[${SEEDS}];
uniform float uBack;

float zig(float v, float s){
  float i = floor(v * 7.0), f = fract(v * 7.0);
  return mix(hash(vec2(i, s)), hash(vec2(i + 1.0, s)), f) - 0.5;
}

void main(){
  vec3 rd = normalize(vP - uEye);
  vec3 n = normalize(vN);
  vec3 q = vP - uAt.xyz;
  if (uBack > 0.5) {
    n = -n;
    float c = max(dot(-rd, n), 0.0);
    float f = 0.04 + 0.96 * pow(1.0 - c, 5.0);
    vec3 col = env(reflect(rd, n), 0.6) * f * 1.1;
    float a = 0.10 + 0.55 * pow(1.0 - c, 3.0);
    float lip = smoothstep(0.10, 0.0, uForm.x - q.y);
    col += uSunCol * 0.030 * lip + vec3(0.02, 0.03, 0.03) * uFill;
    o = vec4(col, a);
    return;
  }
  float R = max(length(q.xz), 0.05);
  float th = atan(q.x, q.z);
  float smear = nl(vec2(th * 0.12, q.y * 0.09), 0.5).x;
  vec3 wob = vec3(nl(vec2(th * 0.05, q.y * 0.04) + 0.3, 1.0).xy - 0.5, 0.0) * 0.05;
  vec3 gn = normalize(n + wob * vec3(1.0, 1.0, 0.0));
  float crackLine = 0.0, crackGlint = 0.0;
  vec3 kick = vec3(0.0);
  if (uCrack.x > 0.0) {
    vec2 x = vec2(th * uAt.w, q.y);
    x += (nl(x * 0.35, 0.0).xy - 0.5) * 0.035 + (nl(x * 1.7 + 0.3, 0.0).zw - 0.5) * 0.010;
    float d1 = 1e5, d2 = 1e5; vec2 s1 = vec2(0.0), s2 = vec2(0.0); float id = 0.0;
    for (int i = 0; i < ${SEEDS}; i++) {
      vec2 k = uSeeds[i];
      float d = dot(x - k, x - k);
      if (d < d1) { d2 = d1; s2 = s1; d1 = d; s1 = k; id = float(i); } else if (d < d2) { d2 = d; s2 = k; }
    }
    float e = dot(0.5 * (s1 + s2) - x, normalize(s2 - s1));
    float far = length((0.5 * (s1 + s2) + x) * 0.5 - vec2(uCrack.y * uAt.w, uCrack.z));
    float on = smoothstep(0.0, -0.10, far - uCrack.x + 0.12 * (hash(s1 + s2) - 0.5));
    float hz = hash(floor((s1 + s2) * 50.0));
    float thin = mix(0.0030, 0.0075, hz);
    crackLine = smoothstep(thin, thin * 0.2, e) * on;
    float along = nl((x + s1) * 0.4, 0.0).y;
    crackGlint = crackLine * (0.10 + 2.6 * pow(hz, 2.5) * smoothstep(0.30, 0.75, along));
    crackGlint += on * smoothstep(0.05, 0.0, e) * pow(hz, 4.0) * 0.16;
    float bruise = exp(-length(x - vec2(uCrack.y * uAt.w, uCrack.z)) * 26.0) * step(0.001, uCrack.x);
    crackGlint += bruise * 1.6;
    kick = vec3(hash(s1) - 0.5, hash(s1 + 3.0) - 0.5, 0.0) * 0.20 * on;
  }
  if (uHair.x > 0.0) {
    float v = q.y / uForm.x;
    float path = 0.40 + zig(v, 1.0) * 0.34 + zig(v * 3.1, 2.0) * 0.07 + (0.95 - v) * 0.35;
    float w = abs(th - path) * R;
    float span = smoothstep(0.655, 0.69, v) * smoothstep(1.0, 0.985, v);
    float line = smoothstep(0.0085, 0.001, w) * span;
    float path2 = 0.40 + (0.95 - 0.80) * 0.35 + zig(0.80, 1.0) * 0.34 + (0.80 - v) * 2.3 + zig(v * 2.0, 4.0) * 0.16;
    float line2 = smoothstep(0.007, 0.001, abs(th - path2) * R) * smoothstep(0.69, 0.71, v) * smoothstep(0.803, 0.795, v);
    float all_ = max(line, line2);
    float gl = exp(-sq((v - uHair.y) / 0.075));
    crackLine = max(crackLine, all_ * uHair.x * 0.8);
    crackGlint = max(crackGlint, all_ * uHair.x * (0.30 + 5.0 * gl));
    crackGlint += uHair.x * gl * exp(-w * 26.0) * 0.16 * span;
  }
  gn = normalize(gn + uBasis * kick);
  float c = max(dot(-rd, gn), 0.0);
  float f = 0.04 + 0.96 * pow(1.0 - c, 5.0);
  vec3 d1 = refract(rd, gn, 1.0 / 1.5);
  float ri = q.y < uForm.z ? 0.0 : R - uForm.y;
  vec2 dd = d1.xz;
  float A = max(dot(dd, dd), 1e-5), B = dot(q.xz, dd), C = dot(q.xz, q.xz) - ri * ri;
  float disc = B * B - A * C;
  float path; vec3 col;
  if (disc > 0.0 && ri > 0.0) {
    float t = (-B - sqrt(disc)) / A;
    path = t;
    vec3 p2 = q + d1 * t;
    vec2 h2 = normalize(p2.xz) * length(n.xz);
    vec3 n2 = normalize(vec3(h2.x, n.y, h2.y));
    vec3 d2 = refract(d1, n2, 1.5);
    if (dot(d2, d2) < 0.01) d2 = reflect(d1, n2);
    d2 = normalize(d2 + uBasis * kick * 0.4);
    col = behind(p2 + uAt.xyz + d2 * mix(0.35, 0.8, smoothstep(0.7, 0.3, c)), smear * 0.7);
    float f2 = 0.04 + 0.96 * pow(1.0 - max(dot(-d1, n2), 0.0), 5.0);
    col = mix(col, env(reflect(rd, normalize(mix(n, n2, 0.6))), 1.0), min(f2, 1.0) * 0.30);
  } else {
    float t = -2.0 * B / A;
    path = min(t, uAt.w * 1.2);
    vec3 p2 = q + d1 * t;
    vec3 n2 = normalize(vec3(p2.x, 0.0, p2.z));
    vec3 d2 = refract(d1, -n2, 1.5);
    if (dot(d2, d2) < 0.01) d2 = reflect(d1, -n2);
    col = mix(behind(p2 + uAt.xyz + d2 * 1.6, 1.0), env(d2, 1.4), ri > 0.0 ? 0.65 : 0.45);
  }
  col *= exp(-path * (vec3(1.0) - uTint) * 3.2);
  col += (uSky * 0.05 + uSunCol * 0.010) * smoothstep(0.02, 0.5, path);
  vec3 r = reflect(rd, gn);
  vec3 mir = env(r, 0.4 + smear * 0.8);
  col = mix(col, mir, f) + mir * 0.018;
  float lip = smoothstep(0.13, 0.02, uForm.x - q.y);
  col += lip * uSunCol * 0.045 * pow(max(dot(gn, normalize(vec3(-0.5, 0.75, 0.3))), 0.0), 3.0);
  float dust = smoothstep(0.60, 0.80, nl(vec2(th * 0.9, q.y * 0.8), 0.0).w) * smoothstep(0.5, 0.7, smear);
  col += dust * 0.018 * uFill;
  col = mix(col, col * 0.30, crackLine * 0.7);
  col += crackGlint * (uSunCol * 0.42 + uFill * 0.5);
  o = vec4(min(col, 24.0), 1.0);
}`;

const SHARD_VERT = `${HEAD}${COMMON}
in vec3 position;
in vec3 normal;
in float aId;
in float aEdge;
uniform sampler2D uMoves;
out vec3 vP; out vec3 vN; out float vEdge; flat out float vId;
void main(){
  int i = int(aId + 0.5);
  vec4 m = texelFetch(uMoves, ivec2(i, 0), 0), q = texelFetch(uMoves, ivec2(i, 1), 0);
  vP = spin(q, position) + m.xyz;
  vN = spin(q, normal);
  vEdge = aEdge; vId = aId;
  gl_Position = m.w > 0.5 ? uVP * vec4(vP, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`;

const SHARD_FRAG = `${HEAD}${COMMON}${GLASS}
in vec3 vP; in vec3 vN; in float vEdge; flat in float vId;
out vec4 o;
void main(){
  vec3 rd = normalize(vP - uEye);
  vec3 n = normalize(vN);
  if (dot(n, rd) > 0.0) n = -n;
  float c = max(dot(-rd, n), 0.0);
  float f = 0.05 + 0.95 * pow(1.0 - c, 4.0);
  vec3 r = reflect(rd, n);
  vec3 col;
  if (vEdge > 1.5) {
    float spark = pow(max(dot(r, normalize(uSun)), 0.0), 6.0);
    col = behind(vP + rd * 0.2 + n * 0.1, 1.0) * 0.6 + env(r, 1.5) * 0.7 + uSunCol * (0.10 + 1.3 * spark) + uFill * 0.18;
  } else if (vEdge > 0.5) {
    vec3 bend = refract(rd, n, 0.62);
    float streak = 0.5 + 0.5 * sin(dot(vP, vec3(31.0, 47.0, 23.0)) + vId * 5.0);
    col = behind(vP + bend * 0.7, 1.5) * vec3(0.30, 0.56, 0.51) * (0.45 + 0.6 * streak);
    col += env(r, 1.2) * (0.16 + f * 0.8) + uFill * vec3(0.03, 0.07, 0.06) + uSunCol * 0.45 * pow(max(dot(r, normalize(uSun)), 0.0), 5.0);
  } else {
    vec3 off = refract(rd, n, 0.72) - rd;
    col = behind(vP + rd * 0.4 + off * 0.55, 0.6) * vec3(0.90, 0.97, 0.955);
    col = mix(col, env(r, 0.5), min(f * 1.5, 1.0)) + env(r, 0.8) * 0.10 + uFill * 0.012 + uSunCol * 0.5 * pow(max(dot(r, normalize(uSun)), 0.0), 9.0);
  }
  o = vec4(min(col, 24.0), 1.0);
}`;

const PAPER_FRAG = `${HEAD}${COMMON}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL;
out vec4 o;
uniform sampler2D uSheet;
uniform vec4 uKind;
void main(){
  vec4 t = texture(uSheet, vUv);
  if (t.a < 0.5) discard;
  vec3 a = pow(t.rgb, vec3(2.2));
  vec3 n = normalize(vN);
  vec3 rd = normalize(vP - uEye);
  bool rear = dot(n, rd) > 0.0;
  if (uKind.y != 0.0) {
    float line = 0.5 + 0.10 * (vUv.y - 0.5) + 0.05 * (nl(vec2(vUv.y * 0.35, 0.3), 0.0).x - 0.5) * 2.0 + 0.018 * (nl(vec2(vUv.y * 1.7, 0.7), 0.0).y - 0.5) * 2.0;
    float s = (vUv.x - line) * uKind.y;
    if (s < 0.0) discard;
    a = mix(vec3(0.86, 0.83, 0.77), a, smoothstep(0.008, 0.016, s + 0.01 * (nl(vUv * 2.0, 0.0).z - 0.5)));
  }
  if (rear) { n = -n; a = mix(vec3(0.62, 0.55, 0.43), a, 0.12); }
  vec3 L = normalize(uSun);
  float fib = nz(vUv * vec2(1.4, 0.9)).x * 0.6 + nz(vUv * 5.0).y * 0.4;
  vec3 col = a * (0.93 + 0.14 * fib);
  float g = gobo(vP, 0.06);
  vec3 li = uFill * (0.30 + 0.98 * max(dot(n, KEY), 0.0)) + uSky * (0.40 + 0.4 * n.y) + uSunCol * g * (0.75 * max(dot(n, L), 0.0) + 0.055 * max(dot(-n, L), 0.0)) + lampOn(vP, n, 0.2) * 1.3;
  col *= li;
  vec2 e = min(vUv, 1.0 - vUv);
  o = vec4(col, 1.0);
}`;

const PANEL_FRAG = `${HEAD}${COMMON}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL;
out vec4 o;
uniform sampler2D uSheet;
uniform vec4 uKind;
uniform vec3 uSize;
void main(){
  vec3 n = normalize(vN);
  vec3 rd = normalize(vP - uEye);
  vec2 uv = vL.xy / uSize.xy + 0.5;
  bool face = vL.z > uSize.z * 0.5 - 0.012 * uSize.z && n.z > 0.2;
  vec4 t = texture(uSheet, clamp(uv, 0.001, 0.999));
  if (t.a < 0.5) discard;
  vec3 a = pow(t.rgb, vec3(2.2));
  vec3 col;
  if (uKind.x < 1.5) {
    float cut = 1.0 - t.r;
    vec2 px = vec2(1.0) / vec2(textureSize(uSheet, 0));
    float hx = texture(uSheet, uv + vec2(px.x * 2.0, 0.0)).r - texture(uSheet, uv - vec2(px.x * 2.0, 0.0)).r;
    float hy = texture(uSheet, uv + vec2(0.0, px.y * 2.0)).r - texture(uSheet, uv - vec2(0.0, px.y * 2.0)).r;
    float br = nz(vec2(vP.x * 0.05, vP.y * 7.0)).x - 0.5;
    float spot = nz(vP.xy * 0.23).y;
    vec3 bn = normalize(n + vec3(-hx * 0.5, -hy * 0.5 + br * 0.13, 0.0) * (face ? 1.0 : 0.2));
    vec3 r = reflect(rd, bn);
    vec3 brass = mix(vec3(0.95, 0.62, 0.24), vec3(0.72, 0.42, 0.15), spot);
    vec3 rf = env(r, 3.6) * 0.75 + uFill * 0.55 * pow(max(dot(bn, normalize(KEY - rd)), 0.0), 9.0) + uFill * (0.05 + 0.20 * max(dot(bn, KEY), 0.0));
    float hz = uv.y + (uv.x - 0.5) * 0.10 + br * 0.05;
    rf += uFill * (0.95 * exp(-sq((hz - 0.74) / 0.17)) + 0.42 * exp(-sq((hz - 0.12) / 0.13)) + 0.16) * (0.85 + br * 0.5);
    float sweep = exp(-sq((uv.x - uv.y * 0.12 - uKind.y) / 0.10));
    rf += sweep * uFill * 1.1 * (0.7 + br);
    col = brass * rf;
    col = mix(col, vec3(0.020, 0.012, 0.008) * (uFill + 0.5), face ? smoothstep(0.25, 0.75, cut) : 0.0);
    col += lampOn(vP, bn, 0.0) * brass * 0.5;
  } else {
    float glow = face ? t.g * 0.0 + smoothstep(0.35, 0.9, max(a.r, a.g)) : 0.0;
    vec3 li = uFill * (0.24 + 0.6 * max(dot(n, KEY), 0.0)) + uSky * 0.3 + lampOn(vP, n, 0.1) * 1.4;
    vec3 r = reflect(rd, n);
    col = (face ? a : vec3(0.05)) * li + env(r, 3.0) * (0.03 + 0.4 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0));
    if (uKind.x > 2.5) col += a * glow * uKind.y;
    if (uKind.x < 2.5) col += (face ? a : vec3(0.6)) * uSunCol * 0.02;
  }
  o = vec4(col, 1.0);
}`;

const DUST_VERT = `${HEAD}${COMMON}
in vec3 position;
uniform float uDust, uFocus;
uniform vec3 uHome;
out vec2 vC; out float vA;
void main(){
  float i = float(gl_InstanceID);
  vec3 h = vec3(hash(vec2(i, 1.0)), hash(vec2(i, 2.0)), hash(vec2(i, 3.0)));
  float wide = uFocus * 1080.0 / uLens.x;
  vec2 at = (h.xy - 0.5) * vec2(1.05, 1.85) + vec2(sin(uT * 0.21 + i), cos(uT * 0.17 + i * 1.7) - uT * 0.3 * h.x) * 0.035;
  vec3 p = uEye + (uHome + uBasis * vec3(at * wide, -uFocus) - uEye) * (1.3 + 0.35 * h.x);
  wide *= 1.4;
  float s = (0.0012 + 0.0042 * h.z * h.z * h.z) * wide;
  vA = (0.25 + 0.75 * hash(vec2(i, 5.0))) * (0.6 + 0.4 * sin(uT * 1.1 + i * 2.7)) * uDust;
  vC = position.xy;
  gl_Position = uVP * vec4(p + uBasis * vec3(position.xy * s, 0.0), 1.0);
}`;
const DUST_FRAG = `${HEAD}${COMMON}
in vec2 vC; in float vA;
out vec4 o;
void main(){ float d = length(vC); o = vec4(uSunCol * vA * smoothstep(1.0, 0.1, d) * 0.55, 0.0); }`;

const PASS_VERT = `${HEAD}precision highp float;
in vec3 position;
void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const COPY_FRAG = `${HEAD}precision highp float;
uniform sampler2D uSrc; uniform float uK; out vec4 o;
void main(){ vec4 c = texelFetch(uSrc, ivec2(gl_FragCoord.xy), 0); o = vec4(min(max(c.rgb, 0.0), 24.0) * uK, 1.0); }`;
const BLUR_FRAG = `${HEAD}precision highp float;
uniform sampler2D uSrc; uniform vec2 uDir, uSize; uniform float uCut; out vec4 o;
void main(){
  vec2 uv = gl_FragCoord.xy / uSize; vec3 acc = vec3(0.0); float sum = 0.0;
  for (int i = -10; i <= 10; i++) {
    float w = exp(-float(i * i) / 36.0);
    vec3 c = textureLod(uSrc, uv + uDir * float(i), 0.0).rgb;
    if (uCut > 0.0) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uCut, uCut * 2.6, l); c = min(c, 8.0); }
    acc += c * w; sum += w;
  }
  o = vec4(acc / sum, 1.0);
}`;
const FINAL_FRAG = `${HEAD}precision highp float;
uniform sampler2D uSrc, uB1, uB2; uniform float uExpo, uBloom; out vec4 o;
vec3 film(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main(){
  vec2 uv = gl_FragCoord.xy / vec2(1080.0, 1920.0);
  vec3 c = texelFetch(uSrc, ivec2(gl_FragCoord.xy), 0).rgb;
  c += (texture(uB1, uv).rgb * 0.16 + texture(uB2, uv).rgb * 0.22) * uBloom;
  c *= uExpo;
  float peak = max(c.r, max(c.g, c.b));
  vec3 a = film(c);
  vec3 b = c / max(peak, 1e-4) * film(vec3(peak)).r;
  c = mix(a, b, 0.35);
  o = vec4(pow(c, vec3(1.0 / 2.2)), 1.0);
}`;

const canvasOf = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext("2d", { willReadFrequently: false })! };
};

const noiseTexture = () => {
  const n = 512;
  const data = new Uint8Array(n * n * 4);
  const grid = (size: number, seed: string) => Float32Array.from({ length: size * size }, (_, i) => random(`${seed}${i}`));
  for (let ch = 0; ch < 4; ch++) {
    const octaves = [8, 16, 32, 64, 128].map((size, o) => ({ size, amp: 0.55 ** o, g: grid(size, `n${ch}-${o}-`) }));
    const total = octaves.reduce((m, o) => m + o.amp, 0);
    let lo = 1;
    let hi = 0;
    const out = new Float32Array(n * n);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let v = 0;
        for (const { size, amp, g } of octaves) {
          const fx = (x / n) * size;
          const fy = (y / n) * size;
          const ix = Math.floor(fx);
          const iy = Math.floor(fy);
          const ux = fx - ix;
          const uy = fy - iy;
          const sx = ux * ux * (3 - 2 * ux);
          const sy = uy * uy * (3 - 2 * uy);
          const at = (i: number, j: number) => g[((iy + j) % size) * size + ((ix + i) % size)]!;
          v += amp * mix(mix(at(0, 0), at(1, 0), sx), mix(at(0, 1), at(1, 1), sx), sy);
        }
        v /= total;
        out[y * n + x] = v;
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
    }
    for (let i = 0; i < n * n; i++) data[i * 4 + ch] = Math.round(((out[i]! - lo) / (hi - lo)) * 255);
  }
  const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};

const gardenTexture = () => {
  const n = 1536;
  const { c, ctx } = canvasOf(n, n);
  ctx.fillStyle = "#5C4420";
  ctx.fillRect(0, 0, n, n);
  const r = (k: string) => random(`garden-${k}`);
  for (let i = 0; i < 90; i++) {
    const x = r(`mx${i}`) * n;
    const y = n * r(`my${i}`);
    const s = n * (0.05 + 0.11 * r(`ms${i}`));
    const m = ctx.createRadialGradient(x, y, 0, x, y, s);
    const dark = r(`md${i}`) > 0.42;
    m.addColorStop(0, dark ? "rgba(22,26,12,0.9)" : "rgba(178,108,34,0.55)");
    m.addColorStop(1, dark ? "rgba(22,26,12,0)" : "rgba(178,108,34,0)");
    ctx.fillStyle = m;
    ctx.fillRect(x - s, y - s, s * 2, s * 2);
  }
  for (let i = 0; i < 190; i++) {
    const x = r(`x${i}`) * n;
    const y = n * r(`y${i}`);
    const s = n * (0.022 + 0.040 * r(`s${i}`));
    const pick = r(`c${i}`);
    const tone = pick > 0.74 ? "255,222,150" : pick > 0.36 ? "246,170,78" : pick > 0.14 ? "142,138,56" : "214,214,196";
    const a = 0.07 + 0.62 * r(`a${i}`) ** 2.6;
    const m = ctx.createRadialGradient(x, y, 0, x, y, s);
    m.addColorStop(0, `rgba(${tone},${a * 0.72})`);
    m.addColorStop(0.82, `rgba(${tone},${a})`);
    m.addColorStop(0.93, `rgba(${tone},${a * 0.9})`);
    m.addColorStop(1, `rgba(${tone},0)`);
    ctx.fillStyle = m;
    ctx.beginPath();
    ctx.arc(x, y, s, 0, 7);
    ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  return t;
};

const crackSeeds = (shape: JarShape, at: [number, number]) => {
  const out: [number, number][] = [];
  const cx = at[0] * shape.r;
  const spokes = 11;
  [0.1, 0.24, 0.44, 0.72, 1.1, 1.62].forEach((ring, k) => {
    for (let i = 0; i < spokes; i++) {
      const a = ((i + (random(`spoke${i}`) - 0.5) * 0.5 + (random(`sj${k}-${i}`) - 0.5) * 0.24) / spokes) * Math.PI * 2;
      const d = ring * shape.r * (0.82 + 0.36 * random(`sd${k}-${i}`));
      const y = at[1] + Math.sin(a) * d;
      if (y > 0.02 && y < shape.h - 0.02) out.push([cx + Math.cos(a) * d, y]);
    }
  });
  for (let i = 0; out.length < SEEDS; i++) {
    const p: [number, number] = [(random(`sx${i}`) * 2 - 1) * Math.PI * shape.r, random(`sy${i}`) * shape.h];
    if (Math.hypot(p[0] - cx, p[1] - at[1]) > 1.15 * shape.r) out.push(p);
  }
  return out;
};

type P2 = [number, number];
const clipCell = (poly: P2[], a: P2, b: P2): P2[] => {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const nx = b[0] - a[0];
  const ny = b[1] - a[1];
  const side = (p: P2) => (p[0] - mx) * nx + (p[1] - my) * ny;
  const out: P2[] = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length]!;
    const sp = side(p);
    const sq = side(q);
    if (sp <= 0) out.push(p);
    if (sp < 0 !== sq < 0 && sp !== sq) {
      const t = sp / (sp - sq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  });
  return out;
};

type Shard = { pivot: V3; vel: V3; axis: V3; rate: number; stays: boolean };

const shatter = (shape: JarShape, at: [number, number]) => {
  const seeds = crackSeeds(shape, at);
  const pos: number[] = [];
  const nor: number[] = [];
  const ids: number[] = [];
  const edges: number[] = [];
  const shards: Shard[] = [];
  const edge = Math.PI * shape.r;
  const on = (p: P2, inset: number): V3 => {
    const a = p[0] / shape.r;
    const r = radiusAt(shape, p[1]) - inset;
    return [Math.sin(a) * r, p[1], Math.cos(a) * r];
  };
  seeds.forEach((s, i) => {
    let poly: P2[] = [[-edge, 0], [edge, 0], [edge, shape.h], [-edge, shape.h]];
    seeds.forEach((o, j) => {
      if (i !== j && poly.length) poly = clipCell(poly, s, o);
    });
    if (poly.length < 3) return;
    const id = shards.length;
    const c: P2 = [poly.reduce((m, p) => m + p[0], 0) / poly.length, poly.reduce((m, p) => m + p[1], 0) / poly.length];
    const pivot = on(c, shape.wall / 2);
    const fine = poly.flatMap((p, k) => {
      const q = poly[(k + 1) % poly.length]!;
      return [0, 1, 2].map((t) => [p[0] + ((q[0] - p[0]) * t) / 3, p[1] + ((q[1] - p[1]) * t) / 3] as P2);
    });
    const tri = (a: V3, b: V3, d: V3, isEdge: number) => {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      const n = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
      const l = Math.hypot(...n) || 1;
      for (const p of [a, b, d]) {
        pos.push(p[0] - pivot[0], p[1] - pivot[1], p[2] - pivot[2]);
        nor.push(n[0]! / l, n[1]! / l, n[2]! / l);
        ids.push(id);
        edges.push(isEdge);
      }
    };
    const skin = shape.wall * 0.55;
    for (const inset of [0, skin]) {
      const mid = fine.map((p) => [(p[0] + c[0]) / 2, (p[1] + c[1]) / 2] as P2);
      fine.forEach((p, k) => {
        const next = (k + 1) % fine.length;
        const o = [on(p, inset), on(fine[next]!, inset), on(mid[k]!, inset), on(mid[next]!, inset), on(c, inset)] as const;
        tri(o[0], o[1], o[3], 0);
        tri(o[0], o[3], o[2], 0);
        tri(o[2], o[3], o[4], 0);
      });
    }
    fine.forEach((p, k) => {
      const q = fine[(k + 1) % fine.length]!;
      tri(on(p, 0), on(q, 0), on(q, skin), 1);
      tri(on(p, 0), on(q, skin), on(p, skin), 1);
    });
    const r = (k: string) => random(`${k}${i}`);
    const out = Math.hypot(pivot[0], pivot[2]) || 1;
    const hit = Math.exp(-Math.hypot(c[0] - at[0] * shape.r, c[1] - at[1]) * 1.1);
    const speed = 2.2 + 3.2 * r("v") + 3.4 * hit;
    shards.push({
      pivot,
      vel: [(pivot[0] / out) * speed + r("vx") * 1.4 - 0.7, 0.4 + 4.2 * r("vy") * (0.4 + pivot[1] / shape.h), (pivot[2] / out) * speed + r("vz") * 1.4 - 0.5],
      axis: [r("ax") - 0.5, r("ay") - 0.5, r("az") - 0.5],
      rate: 5 + 16 * r("ar"),
      stays: c[1] < shape.h * 0.055,
    });
  });
  for (let i = 0; i < CRUMBS; i++) {
    const r = (k: string) => random(`crumb-${k}${i}`);
    const p: P2 = [at[0] * shape.r + (r("x") + r("x2") - 1) * 2.4 * shape.r, Math.max(0.1, Math.min(shape.h, at[1] + (r("y") + r("y2") - 1) * 1.7))];
    const pivot = on(p, 0);
    const id = shards.length;
    const size = shape.r * (0.008 + 0.034 * r("s") ** 3);
    [0, 1, 2].forEach((k) => {
      const a = k * 2.1 + r(`t${k}`) * 1.2;
      pos.push(Math.cos(a) * size, Math.sin(a) * size, (r(`z${k}`) - 0.5) * size * 0.4);
      nor.push(0, 0, 1);
      ids.push(id);
      edges.push(2);
    });
    const out = Math.hypot(pivot[0], pivot[2]) || 1;
    const speed = 2 + 8.5 * r("v");
    shards.push({ pivot, vel: [(pivot[0] / out) * speed + r("vx") * 3 - 1.5, 5.6 * r("vy") - 0.4, Math.min(2.6, (pivot[2] / out) * speed + r("vz") * 3 - 1.5)], axis: [r("ax") - 0.5, r("ay") - 0.5, r("az") - 0.5], rate: 14 + 30 * r("ar"), stays: false });
  }
  return { geometry: { pos, nor, ids, edges }, shards, seeds };
};

const shardMoves = (shards: Shard[], at: V3, t: number, out: Float32Array, ledge: { y: number; front: number }) => {
  const g = 30;
  shards.forEach((s, i) => {
    const p: V3 = [s.pivot[0] + at[0], s.pivot[1] + at[1], s.pivot[2] + at[2]];
    let time = s.stays ? 0 : t;
    const drop = p[1] - ledge.y - 0.035;
    const land = (s.vel[1] + Math.sqrt(s.vel[1] ** 2 + 2 * g * Math.max(drop, 0))) / g;
    const zLand = p[2] + s.vel[2] * land;
    if (zLand < ledge.front && time > land) time = land + (1 - Math.exp(-(time - land) * 9)) * 0.05;
    const y = zLand < ledge.front && time >= land ? ledge.y + 0.035 : p[1] + s.vel[1] * time - (g / 2) * time * time;
    out.set([p[0] + s.vel[0] * time, y, p[2] + s.vel[2] * time, 1], i * 4);
    out.set(turn(s.axis, s.rate * time), (PIECES + i) * 4);
  });
};

const halton = (i: number, b: number) => {
  let f = 1;
  let r = 0;
  let n = i;
  while (n > 0) {
    f /= b;
    r += f * (n % b);
    n = Math.floor(n / b);
  }
  return r;
};

type U = Record<string, THREE.IUniform>;
const HALF = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter } as const;

class Stage {
  private gl: THREE.WebGLRenderer;
  private shared: U;
  private balls = new Float32Array(BALLS * ROWS * 4);
  private ballTex: THREE.DataTexture;
  private atlas: { c: HTMLCanvasElement; ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; y: number; rects: Map<string, [number, number, number, number]> };
  private sheets = new Map<string, THREE.CanvasTexture>();
  private quad: THREE.BufferGeometry;
  private camera = new THREE.Camera();
  private hdr = new THREE.WebGLRenderTarget(W, H, { ...HALF, depthBuffer: true, depthTexture: new THREE.DepthTexture(W, H, THREE.FloatType) });
  private copy = new THREE.WebGLRenderTarget(W, H, { ...HALF, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  private sum = new THREE.WebGLRenderTarget(W, H, { ...HALF, type: THREE.FloatType });
  private envMap = new THREE.WebGLRenderTarget(1024, 512, { ...HALF, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping });
  private half = [0, 1].map(() => new THREE.WebGLRenderTarget(360, 640, HALF));
  private wide = [0, 1].map(() => new THREE.WebGLRenderTarget(120, 213, HALF));
  private pass: Record<"env" | "copy" | "add" | "blur" | "final", THREE.Mesh<THREE.BufferGeometry, THREE.RawShaderMaterial>>;
  private back: THREE.Mesh;
  private marbles: THREE.Mesh<THREE.InstancedBufferGeometry>;
  private dust: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.RawShaderMaterial>;
  private geo = new Map<string, THREE.BufferGeometry>();
  private pool = new Map<string, THREE.Mesh<THREE.BufferGeometry, THREE.RawShaderMaterial>>();
  private broken = new Map<string, ReturnType<typeof shatter>>();

  constructor(canvas: HTMLCanvasElement) {
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    this.gl.debug.onShaderError = (g, _p, vs, fs) => {
      throw new Error(`${g.getShaderInfoLog(vs) ?? ""} ${g.getShaderInfoLog(fs) ?? ""}`);
    };
    this.gl.setPixelRatio(1);
    this.gl.setSize(W, H, false);
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.gl.autoClear = false;
    this.gl.sortObjects = false;
    this.ballTex = new THREE.DataTexture(this.balls, BALLS, ROWS, THREE.RGBAFormat, THREE.FloatType);
    const a = canvasOf(ATLAS, ATLAS / 2);
    const tex = new THREE.CanvasTexture(a.c);
    tex.colorSpace = THREE.NoColorSpace;
    tex.flipY = false;
    tex.premultiplyAlpha = false;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    this.atlas = { ...a, tex, y: 0, rects: new Map() };
    const v = (x: unknown) => ({ value: x });
    this.shared = {
      uEye: v(new THREE.Vector3()), uSun: v(new THREE.Vector3()), uSunCol: v(new THREE.Vector3()), uFill: v(new THREE.Vector3()), uSky: v(new THREE.Vector3()), uRoom: v(new THREE.Vector3()),
      uLampAt: v(new THREE.Vector3()), uLampCol: v(new THREE.Vector3()), uOutside: v(1), uT: v(0), uSeed: v(0), uBasis: v(new THREE.Matrix3()), uLens: v(new THREE.Vector3()), uVP: v(new THREE.Matrix4()),
      uBalls: v(this.ballTex), uNoise: v(noiseTexture()), uGarden: v(gardenTexture()), uEnv: v(this.envMap.texture), uAtlas: v(tex), uCount: v(0),
      uJars: v(Array.from({ length: 6 }, () => new THREE.Vector4())), uJarB: v(Array.from({ length: 6 }, () => new THREE.Vector4())), uJarCount: v(0), uCopy: v(this.copy.texture), uDust: v(0), uFocus: v(5), uHome: v(new THREE.Vector3()),
    };
    this.quad = new THREE.PlaneGeometry(2, 2);
    const full = (frag: string, uniforms: U, extra: Partial<THREE.ShaderMaterialParameters> = {}) => {
      const m = new THREE.Mesh(this.quad, new THREE.RawShaderMaterial({ vertexShader: PASS_VERT.slice(16), fragmentShader: frag.slice(16), glslVersion: THREE.GLSL3, uniforms, depthTest: false, depthWrite: false, ...extra }));
      m.frustumCulled = false;
      return m;
    };
    this.pass = {
      env: full(ENV_FRAG, { ...this.shared, uEnv: v(null) }),
      copy: full(COPY_FRAG, { uSrc: v(null), uK: v(1) }),
      add: full(COPY_FRAG, { uSrc: v(null), uK: v(1) }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true }),
      blur: full(BLUR_FRAG, { uSrc: v(null), uDir: v(new THREE.Vector2()), uSize: v(new THREE.Vector2()), uCut: v(0) }),
      final: full(FINAL_FRAG, { uSrc: v(null), uB1: v(null), uB2: v(null), uExpo: v(1), uBloom: v(1) }),
    };
    this.back = new THREE.Mesh(this.quad, this.material(SCREEN_VERT, BACK_FRAG, {}, { depthWrite: false }));
    this.back.frustumCulled = false;
    const instanced = (n: number) => {
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute("position", this.quad.getAttribute("position"));
      g.setIndex(this.quad.getIndex());
      g.instanceCount = n;
      return g;
    };
    this.marbles = new THREE.Mesh(instanced(0), this.material(BALL_VERT, BALL_FRAG));
    this.marbles.frustumCulled = false;
    this.dust = new THREE.Mesh(instanced(90), this.material(DUST_VERT, DUST_FRAG, {}, { depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }));
    this.dust.frustumCulled = false;
  }

  private material(vert: string, frag: string, own: U = {}, extra: Partial<THREE.ShaderMaterialParameters> = {}) {
    return new THREE.RawShaderMaterial({ vertexShader: vert.slice(16), fragmentShader: frag.slice(16), glslVersion: THREE.GLSL3, uniforms: { ...this.shared, ...own }, side: THREE.DoubleSide, ...extra });
  }

  private once<T>(map: Map<string, T>, key: string, make: () => T) {
    const hit = map.get(key);
    if (hit) return hit;
    const made = make();
    map.set(key, made);
    return made;
  }

  private sheet(s: Sheet) {
    if (this.sheets.size > 24 && !this.sheets.has(s.key)) {
      const [key, old] = this.sheets.entries().next().value!;
      old.dispose();
      this.sheets.delete(key);
    }
    return this.once(this.sheets, s.key, () => {
      const { c, ctx } = canvasOf(s.w, s.h);
      s.draw(ctx, s.w, s.h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.NoColorSpace;
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.anisotropy = 16;
      return t;
    });
  }

  private rect(s: Sheet) {
    return this.once(this.atlas.rects, s.key, () => {
      const i = this.atlas.rects.size;
      const x = (i % 2) * (ATLAS / 2);
      const y = Math.floor(i / 2) * 512;
      this.atlas.ctx.save();
      this.atlas.ctx.translate(x + 8, y + 8);
      this.atlas.ctx.beginPath();
      this.atlas.ctx.rect(0, 0, s.w, s.h);
      this.atlas.ctx.clip();
      s.draw(this.atlas.ctx, s.w, s.h);
      this.atlas.ctx.restore();
      this.atlas.tex.needsUpdate = true;
      return [(x + 8) / ATLAS, (y + 8) / (ATLAS / 2), s.w / ATLAS, s.h / (ATLAS / 2)] as [number, number, number, number];
    });
  }

  private mesh(key: string, geometry: () => THREE.BufferGeometry, material: () => THREE.RawShaderMaterial) {
    return this.once(this.pool, key, () => {
      const m = new THREE.Mesh(geometry(), material());
      m.frustumCulled = false;
      return m;
    });
  }

  private loadBalls(list: Marble[]) {
    const kinds = { eye: 0, swirl: 1, clear: 2, slip: 3 };
    const b = this.balls;
    const put = (i: number, r: number, v: number[]) => b.set(v, (r * BALLS + i) * 4);
    list.forEach((m, i) => {
      put(i, 0, [...m.at, m.r]);
      put(i, 1, m.q);
      put(i, 2, [...m.style.glass, kinds[m.style.kind]]);
      put(i, 3, [...m.style.core, m.style.body]);
      put(i, 4, [...m.style.accent, m.seed ?? random(`m${i}`)]);
      if (!m.label) put(i, 5, [0, 0, 0, 0]);
      else {
        const [x, y, w, h] = this.rect(m.label.sheet);
        put(i, 5, [x, y, w, Math.round(m.label.arc * 100) + h]);
      }
    });
    this.ballTex.needsUpdate = true;
    this.shared.uCount!.value = list.length;
    this.marbles.geometry.instanceCount = list.length;
  }

  private aim(c: Cam, i: number, n: number) {
    const [sy, cy, sp, cp] = [Math.sin(c.yaw), Math.cos(c.yaw), Math.sin(c.pitch), Math.cos(c.pitch)];
    const right = new THREE.Vector3(cy, 0, -sy);
    const back = new THREE.Vector3(sy * cp, -sp, cy * cp);
    const up = new THREE.Vector3().crossVectors(back, right);
    const jx = halton(i + 1, 2) - 0.5;
    const jy = halton(i + 1, 3) - 0.5;
    const a = i * 2.39996 + 0.4;
    const rad = Math.sqrt((i + 0.5) / n) * c.blur;
    const lx = Math.cos(a) * rad;
    const ly = Math.sin(a) * rad;
    const at = new THREE.Vector3(...c.eye).addScaledVector(right, lx).addScaledVector(up, ly);
    const cx = c.cx + (lx * c.f) / c.focus + jx * 1.15;
    const py = c.cy - (ly * c.f) / c.focus + jy * 1.15;
    this.shared.uFocus!.value = c.focus;
    (this.shared.uHome!.value as THREE.Vector3).set(...c.eye);
    const near = 0.05;
    const far = 60;
    const x = right.clone().multiplyScalar((2 * c.f) / W).addScaledVector(back, -((2 * cx) / W - 1));
    const y = up.clone().multiplyScalar((2 * c.f) / H).addScaledVector(back, -(1 - (2 * py) / H));
    const z = back.clone().multiplyScalar(-(far + near) / (far - near));
    const w = back.clone().multiplyScalar(-1);
    const row = (v: THREE.Vector3, extra = 0): [number, number, number, number] => [v.x, v.y, v.z, -v.dot(at) + extra];
    (this.shared.uVP!.value as THREE.Matrix4).set(...row(x), ...row(y), ...row(z, (-2 * far * near) / (far - near)), ...row(w));
    (this.shared.uEye!.value as THREE.Vector3).copy(at);
    (this.shared.uLens!.value as THREE.Vector3).set(c.f, cx, py);
    (this.shared.uBasis!.value as THREE.Matrix3).set(right.x, up.x, back.x, right.y, up.y, back.y, right.z, up.z, back.z);
  }

  private light(l: Light, i: number, t: number) {
    const set = (k: string, v: V3) => (this.shared[k]!.value as THREE.Vector3).set(...v);
    const s = Math.hypot(...l.sun);
    const wob = i < 0 ? 0 : 0.016;
    const a = i * 2.1;
    set("uSun", [l.sun[0] / s + Math.cos(a) * wob, l.sun[1] / s + Math.sin(a) * wob, l.sun[2] / s]);
    set("uSunCol", l.sunColor);
    set("uFill", l.fill);
    set("uSky", l.sky);
    set("uRoom", l.room);
    set("uLampAt", l.lamp?.at ?? [0, -50, 0]);
    set("uLampCol", l.lamp?.color ?? [0, 0, 0]);
    this.shared.uOutside!.value = l.outside;
    this.shared.uT!.value = t;
    this.shared.uSeed!.value = i < 0 ? 0 : (((i * 7) % 16) + 0.5) / 16;
  }

  private draw1(m: THREE.Object3D, target: THREE.WebGLRenderTarget | null) {
    this.gl.setRenderTarget(target);
    this.gl.render(m as THREE.Scene, this.camera);
  }

  private paper(g: THREE.Group, key: string, sheet: Sheet, geometry: () => THREE.BufferGeometry, tear = 0) {
    const m = this.mesh(key, geometry, () => this.material(MESH_VERT, PAPER_FRAG, { uSheet: { value: null }, uKind: { value: new THREE.Vector4() } }));
    m.geometry = geometry();
    m.material.uniforms.uSheet!.value = this.sheet(sheet);
    m.material.uniforms.uKind!.value.set(0, tear, 0, 0);
    g.add(m);
    return m;
  }

  private solids(s: Scene) {
    const g = new THREE.Group();
    g.add(this.back);
    s.shelves.forEach((b, i) => {
      const m = this.mesh(`shelf${i}`, () => new THREE.BoxGeometry(1, 1, 1), () => this.material(MESH_VERT, SHELF_FRAG, { uSlab: { value: new THREE.Vector4() }, uSlabZ: { value: new THREE.Vector4() }, uTone: { value: new THREE.Vector3() }, uDrawer: { value: new THREE.Vector4() } }));
      m.scale.set(b.x[1] - b.x[0], b.thick, b.z[1] - b.z[0]);
      m.position.set((b.x[0] + b.x[1]) / 2, b.y - b.thick / 2, (b.z[0] + b.z[1]) / 2);
      m.material.uniforms.uSlab!.value.set(b.x[1], b.y, b.thick, 0);
      m.material.uniforms.uSlabZ!.value.set(b.z[0], b.z[1], 0, 0.13 + i * 0.41);
      m.material.uniforms.uDrawer!.value.set(b.drawers?.width ?? 0, b.drawers?.height ?? 0, b.drawers?.shift ?? 0, 0);
      m.material.uniforms.uTone!.value.set(...(b.tone ?? [1, 1, 1]));
      g.add(m);
    });
    (s.panels ?? []).forEach((p, i) => {
      const m = this.mesh(`panel${i}`, () => new THREE.BoxGeometry(1, 1, 1), () => this.material(MESH_VERT, PANEL_FRAG, { uSheet: { value: null }, uKind: { value: new THREE.Vector4() }, uSize: { value: new THREE.Vector3() } }));
      m.geometry = this.once(this.geo, `box${p.size.join(",")}`, () => new THREE.BoxGeometry(...p.size));
      m.position.set(...p.at);
      m.rotation.y = p.yaw ?? 0;
      m.material.uniforms.uSheet!.value = this.sheet(p.sheet);
      m.material.uniforms.uKind!.value.set({ brass: 1, paper: 2, sign: 3 }[p.kind], p.power ?? 0, 0, 0);
      m.material.uniforms.uSize!.value.set(...p.size);
      g.add(m);
    });
    (s.papers ?? []).forEach((p, i) => {
      const m = this.paper(g, `loose${i}`, p.sheet, () => this.once(this.geo, `loose${p.size.join(",")}`, () => new THREE.PlaneGeometry(p.size[0], p.size[1], 48, 12)), p.tear ?? 0);
      const key = `loose-live${i}`;
      const geo = this.once(this.geo, key, () => new THREE.PlaneGeometry(p.size[0], p.size[1], 48, 12));
      const flat = this.once(this.geo, `loose${p.size.join(",")}`, () => new THREE.PlaneGeometry(p.size[0], p.size[1], 48, 12));
      const src = flat.getAttribute("position");
      const pos = geo.getAttribute("position");
      const k = Math.max(0.02, Math.abs(p.curl));
      for (let v = 0; v < src.count; v++) {
        const a = src.getX(v) * k + src.getY(v) * k * 0.25;
        pos.setXYZ(v, Math.sin(a) / k - src.getY(v) * 0.25, src.getY(v), ((Math.cos(a) - 1) / k) * Math.sign(p.curl || 1));
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      m.geometry = geo;
      m.position.set(...p.at);
      m.quaternion.set(...p.q);
    });
    s.jars.forEach((j, i) => {
      if ((j.burst ?? 0) > 0) return;
      g.add(this.jarMesh(j, i, true));
    });
    g.add(this.marbles);
    return g;
  }

  private jarMesh(j: Jar, i: number, back: boolean) {
    const seedKey = `${j.shape.r}-${(j.crack?.at ?? [0, 0]).join(",")}`;
    const m = this.mesh(`jar${back ? "B" : "F"}${i}`, () => new THREE.BufferGeometry(), () =>
      this.material(MESH_VERT, JAR_FRAG, {
        uAt: { value: new THREE.Vector4() }, uForm: { value: new THREE.Vector4() }, uCrack: { value: new THREE.Vector4() }, uHair: { value: new THREE.Vector4() }, uTint: { value: new THREE.Vector3() }, uBack: { value: back ? 1 : 0 },
        uSeeds: { value: Array.from({ length: SEEDS }, () => new THREE.Vector2()) },
      }, back ? { side: THREE.BackSide, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } : { side: THREE.FrontSide }),
    );
    m.geometry = this.once(this.geo, `jar${JSON.stringify(j.shape)}`, () => {
      const g = new THREE.LatheGeometry(outerWall(j.shape).map(([r, y]) => new THREE.Vector2(r, y)), 128);
      return g;
    });
    m.position.set(...j.at);
    const u = m.material.uniforms;
    u.uAt!.value.set(...j.at, j.shape.r);
    u.uForm!.value.set(j.shape.h, j.shape.wall, j.shape.base, j.shape.neck);
    u.uCrack!.value.set(j.crack?.reach ?? 0, j.crack?.at[0] ?? 0, j.crack?.at[1] ?? 0, 0);
    u.uHair!.value.set(j.hairline?.amount ?? 0, j.hairline?.glint ?? 0, 0, 0);
    u.uTint!.value.set(...(j.tint ?? [0.72, 0.86, 0.83]));
    if (j.crack) this.once(this.broken, seedKey, () => shatter(j.shape, j.crack!.at)).seeds.forEach((s, k) => u.uSeeds!.value[k].set(...s));
    return m;
  }

  private glass(s: Scene) {
    const g = new THREE.Group();
    const [ex, , ez] = s.cam.eye;
    s.jars
      .map((j, i) => ({ j, i, d: Math.hypot(j.at[0] - ex, j.at[2] - ez) }))
      .sort((a, b) => b.d - a.d)
      .forEach(({ j, i }) => {
        if (!j.burst || j.burst <= 0) {
          g.add(this.jarMesh(j, i, false));
          return;
        }
        const at = j.crack?.at ?? [0, j.shape.h * 0.6];
        const b = this.once(this.broken, `${j.shape.r}-${at.join(",")}`, () => shatter(j.shape, at));
        const moves = new Float32Array(PIECES * 2 * 4);
        const m = this.mesh(`shards${i}`, () => {
          const geo = new THREE.BufferGeometry();
          geo.setAttribute("position", new THREE.Float32BufferAttribute(b.geometry.pos, 3));
          geo.setAttribute("normal", new THREE.Float32BufferAttribute(b.geometry.nor, 3));
          geo.setAttribute("aId", new THREE.Float32BufferAttribute(b.geometry.ids, 1));
          geo.setAttribute("aEdge", new THREE.Float32BufferAttribute(b.geometry.edges, 1));
          return geo;
        }, () => this.material(SHARD_VERT, SHARD_FRAG, { uMoves: { value: new THREE.DataTexture(moves, PIECES, 2, THREE.RGBAFormat, THREE.FloatType) } }));
        const tex = m.material.uniforms.uMoves!.value as THREE.DataTexture;
        const ledge = s.shelves.find((b) => Math.abs(b.y - j.at[1]) < 0.01);
        shardMoves(b.shards, j.at, j.burst, tex.image.data as Float32Array, { y: j.at[1], front: ledge?.z[1] ?? 1.4 });
        tex.needsUpdate = true;
        g.add(m);
      });
    s.jars.forEach((j, i) => {
      if (!j.label || (j.burst ?? 0) > 0) return;
      const l = j.label;
      const m = this.paper(g, `label${i}`, l.sheet, () =>
        this.once(this.geo, `wrap${j.shape.r}-${l.half}-${l.from}-${l.to}`, () => {
          const p = new THREE.PlaneGeometry(1, 1, 64, 12);
          const pos = p.getAttribute("position");
          const nor = p.getAttribute("normal");
          for (let k = 0; k < pos.count; k++) {
            const a = pos.getX(k) * 2 * l.half;
            const y = l.from + (pos.getY(k) + 0.5) * (l.to - l.from);
            const edge = Math.max(0, Math.abs(pos.getX(k)) * 2 - 0.9) * 10;
            const r = radiusAt(j.shape, y) + 0.007 + 0.012 * edge * edge * j.shape.r;
            pos.setXYZ(k, Math.sin(a) * r, y, Math.cos(a) * r);
            nor.setXYZ(k, Math.sin(a), 0, Math.cos(a));
          }
          return p;
        }),
      );
      m.position.set(...j.at);
    });
    if (s.dust) {
      this.shared.uDust!.value = s.dust;
      g.add(this.dust);
    }
    return g;
  }

  private run(p: keyof Stage["pass"], target: THREE.WebGLRenderTarget | null, set: Record<string, unknown>) {
    const m = this.pass[p];
    Object.entries(set).forEach(([k, v]) => {
      m.material.uniforms[k]!.value = v;
    });
    this.draw1(m, target);
  }

  draw(sceneAt: (f: number) => Scene, frame: number, samples: number, shutter: number) {
    const gl = this.gl;
    gl.setClearColor(0x000000, 0);
    gl.setRenderTarget(this.sum);
    gl.clear();
    let last: Scene | null = null;
    for (let i = 0; i < samples; i++) {
      const at = frame + ((i + 0.5) / samples - 0.5) * shutter;
      const s = sceneAt(Math.max(0, at));
      last = s;
      this.loadBalls(s.marbles);
      this.light(s.light, i, at / 30);
      const whole = s.jars.filter((j) => !(j.burst && j.burst > 0)).slice(0, 6);
      whole.forEach((j, k) => {
        this.shared.uJars!.value[k].set(...j.at, j.shape.r);
        this.shared.uJarB!.value[k].set(j.shape.neck, j.shape.h, j.shape.shoulder, j.shape.collar);
      });
      this.shared.uJarCount!.value = whole.length;
      if (i === 0) this.run("env", this.envMap, {});
      this.aim(s.cam, i, samples);
      gl.setRenderTarget(this.hdr);
      gl.clear();
      this.draw1(this.solids(s), this.hdr);
      this.run("copy", this.copy, { uSrc: this.hdr.texture });
      this.draw1(this.glass(s), this.hdr);
      this.run("add", this.sum, { uSrc: this.hdr.texture, uK: 1 / samples });
      gl.getContext().flush();
    }
    const blur = (src: THREE.WebGLRenderTarget, dst: THREE.WebGLRenderTarget, dx: number, dy: number, cut: number) => this.run("blur", dst, { uSrc: src.texture, uDir: new THREE.Vector2(dx, dy), uSize: new THREE.Vector2(dst.width, dst.height), uCut: cut });
    blur(this.sum, this.half[0]!, 1 / 540, 0, 1.2);
    blur(this.half[0]!, this.half[1]!, 0, 1 / 960, 0);
    blur(this.half[1]!, this.wide[0]!, 1 / 120, 0, 0);
    blur(this.wide[0]!, this.wide[1]!, 0, 1 / 213, 0);
    this.run("final", null, { uSrc: this.sum.texture, uB1: this.half[1]!.texture, uB2: this.wide[1]!.texture, uExpo: last?.light.exposure ?? 1, uBloom: last?.bloom ?? 1 });
    const g = gl.getContext();
    g.finish();
    const err = g.getError();
    if (err) throw new Error(`webgl error ${err}`);
  }
}

export const MarbleStage: React.FC<{ f: number; scene: (f: number) => Scene; samples?: number; shutter?: number }> = ({ f, scene, samples = 16, shutter = 0.5 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    stage.current ??= new Stage(ref.current);
    stage.current.draw(scene, f, samples, shutter);
  });
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 0, top: 0, width: W, height: H }} />;
};

export type InkLine = { text: string; size: number; y: number; color?: string; weight?: number; reveal?: number; tilt?: number; underline?: string; fit?: number };

const fontOf = (weight: number, size: number) => `${weight} ${size}px "${FONT.hand}"`;

export const handLine = (ctx: CanvasRenderingContext2D, cx: number, line: InkLine, seed: string) => {
  const { text, y, color = "#1D1B22", weight = 700, reveal = 1, tilt = 0 } = line;
  ctx.save();
  ctx.font = fontOf(weight, 100);
  const wide = (l: string) => ctx.measureText(l).width * (l === " " ? 0.72 : 1);
  const natural = [...text].reduce((m, l) => m + wide(l), 0) / 100;
  const size = Math.min(line.size, line.fit ? line.fit / natural : Infinity);
  ctx.font = fontOf(weight, size);
  const letters = [...text];
  const widths = letters.map(wide);
  const total = widths.reduce((a, b) => a + b, 0);
  ctx.translate(cx, y);
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.rect(-total / 2 - size * 0.2, -size * 1.4, (total + size * 0.4) * reveal, size * 2.4);
  ctx.clip();
  ctx.fillStyle = color;
  let x = -total / 2;
  letters.forEach((l, i) => {
    const w = widths[i]!;
    ctx.save();
    ctx.translate(x + w / 2, (random(`${seed}y${i}`) - 0.5) * size * 0.035);
    ctx.rotate((random(`${seed}r${i}`) - 0.5) * 0.045);
    ctx.fillText(l, -w / 2, 0);
    ctx.restore();
    x += w;
  });
  if (line.underline) {
    ctx.strokeStyle = line.underline;
    ctx.lineWidth = size * 0.055;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-total * 0.47, size * 0.27);
    ctx.bezierCurveTo(-total * 0.2, size * 0.18, total * 0.15, size * 0.34, total * 0.48, size * 0.2);
    ctx.stroke();
  }
  ctx.restore();
};

export const paperLabel = (key: string, w: number, h: number, lines: InkLine[], options: { paper?: string; border?: string; inset?: number } = {}): Sheet => ({
  key: `${key}-${lines.map((l) => Math.round((l.reveal ?? 1) * 40)).join(".")}`,
  w,
  h,
  draw: (ctx) => {
    const m = Math.min(w, h);
    ctx.save();
    ctx.beginPath();
    const steps = 90;
    const rough = (i: number, side: string) => (random(`${key}${side}${i}`) - 0.5) * m * 0.008;
    for (let i = 0; i <= steps; i++) ctx.lineTo((i / steps) * w, 4 + Math.abs(rough(i, "t")));
    for (let i = 0; i <= steps; i++) ctx.lineTo(w - 4 - Math.abs(rough(i, "r")), (i / steps) * h);
    for (let i = steps; i >= 0; i--) ctx.lineTo((i / steps) * w, h - 4 - Math.abs(rough(i, "b")));
    for (let i = steps; i >= 0; i--) ctx.lineTo(4 + Math.abs(rough(i, "l")), (i / steps) * h);
    ctx.clip();
    ctx.fillStyle = options.paper ?? "#F6ECD6";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) {
      ctx.strokeStyle = random(`${key}f${i}`) > 0.5 ? "rgba(120,90,50,0.07)" : "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1.4;
      const x = random(`${key}fx${i}`) * w;
      const y = random(`${key}fy${i}`) * h;
      const a = random(`${key}fa${i}`) * 6.3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14, x + Math.cos(a + 0.7) * 30, y + Math.sin(a + 0.7) * 30);
      ctx.stroke();
    }
    const stain = ctx.createRadialGradient(w * 0.5, h * 0.5, m * 0.3, w * 0.5, h * 0.5, w * 0.62);
    stain.addColorStop(0, "rgba(170,120,60,0)");
    stain.addColorStop(1, "rgba(170,120,60,0.20)");
    ctx.fillStyle = stain;
    ctx.fillRect(0, 0, w, h);
    if (options.border) {
      ctx.strokeStyle = options.border;
      const inset = m * (options.inset ?? 0.062);
      const notch = m * 0.075;
      const frame = (d: number, lw: number) => {
        const a = inset + d;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(a + notch, a);
        ctx.lineTo(w - a - notch, a);
        ctx.quadraticCurveTo(w - a - notch, a + notch, w - a, a + notch);
        ctx.lineTo(w - a, h - a - notch);
        ctx.quadraticCurveTo(w - a - notch, h - a - notch, w - a - notch, h - a);
        ctx.lineTo(a + notch, h - a);
        ctx.quadraticCurveTo(a + notch, h - a - notch, a, h - a - notch);
        ctx.lineTo(a, a + notch);
        ctx.quadraticCurveTo(a + notch, a + notch, a + notch, a);
        ctx.stroke();
      };
      frame(0, m * 0.011);
      frame(m * 0.024, m * 0.004);
    }
    lines.forEach((l, i) => handLine(ctx, w / 2, l, `${key}${i}`));
    ctx.restore();
  },
});

export const marbleWord = (text: string, size = 330): MarbleLabel => ({
  arc: 2.25,
  sheet: {
    key: `word-${text}`,
    w: 1700,
    h: 480,
    draw: (ctx, w) => {
      ctx.font = `700 ${size}px "${FONT.display}"`;
      ctx.letterSpacing = "-6px";
      const k = Math.min(1, (w - 60) / ctx.measureText(text).width);
      ctx.font = `700 ${size * k}px "${FONT.display}"`;
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(text, w / 2, 240 + size * k * 0.33);
    },
  },
});

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const ShelfCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1200 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: FONT.display, fontWeight: 640, fontSize: 66, lineHeight: 1.12, letterSpacing: "-0.035em", whiteSpace: "nowrap", color: "#FFFFFF", textShadow: "0 2px 4px rgba(20,8,0,0.8), 0 0 30px rgba(20,8,0,0.75), 0 0 60px rgba(20,8,0,0.5)" }}>
      {cur.words.map((x, i) => {
        const p = tween(f, x.at - 2, x.at + 4, EASE.out);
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
