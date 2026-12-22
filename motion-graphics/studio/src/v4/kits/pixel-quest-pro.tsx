import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";

export const LW = 270;
export const LH = 480;
export const PX = 4;

export type C = readonly [number, number, number];
export type Fill = C | ((x: number, y: number) => C | null);
export type Pt = readonly [number, number];

export const hex = (s: string): C => {
  const n = parseInt(s.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
export const mix = (a: C, b: C, t: number): C => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const bayer = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)]!;
export const hash = (x: number, y = 0, s = 0) => {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const noise = (x: number, y = 0, s = 0) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = (x - xi) * (x - xi) * (3 - 2 * (x - xi));
  const v = (y - yi) * (y - yi) * (3 - 2 * (y - yi));
  const a = hash(xi, yi, s);
  const b = hash(xi + 1, yi, s);
  const c = hash(xi, yi + 1, s);
  const d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
export const ramp = (cols: readonly C[], v: number, x: number, y: number, hard = 0.3): C => {
  const p = clamp(v, 0, 0.9999) * (cols.length - 1);
  const i = Math.floor(p);
  const t = clamp((p - i - hard) / (1 - 2 * hard));
  return cols[t > bayer(x, y) ? i + 1 : i]!;
};

export class Layer {
  d: Uint8ClampedArray;
  g: Uint8Array;
  x0 = 9999;
  y0 = 9999;
  x1 = -1;
  y1 = -1;
  constructor(
    public w: number,
    public h: number,
  ) {
    this.d = new Uint8ClampedArray(w * h * 4);
    this.g = new Uint8Array(w * h);
  }
  clear() {
    if (this.x1 >= 0) {
      this.d.fill(0, this.y0 * this.w * 4, (this.y1 + 1) * this.w * 4);
      this.g.fill(0, this.y0 * this.w, (this.y1 + 1) * this.w);
    }
    this.x0 = this.y0 = 9999;
    this.x1 = this.y1 = -1;
    return this;
  }
  put(x: number, y: number, c: C, a = 1, glow = 0) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    if (x < this.x0) this.x0 = x;
    if (x > this.x1) this.x1 = x;
    if (y < this.y0) this.y0 = y;
    if (y > this.y1) this.y1 = y;
    const i = (y * this.w + x) * 4;
    const d = this.d;
    if (a >= 1) {
      d[i] = c[0];
      d[i + 1] = c[1];
      d[i + 2] = c[2];
      d[i + 3] = 255;
      this.g[i >> 2] = glow * 255;
      return;
    }
    const da = d[i + 3]! / 255;
    const oa = a + da * (1 - a);
    if (oa <= 0) return;
    const k = a / oa;
    d[i] = d[i]! + (c[0] - d[i]!) * k;
    d[i + 1] = d[i + 1]! + (c[1] - d[i + 1]!) * k;
    d[i + 2] = d[i + 2]! + (c[2] - d[i + 2]!) * k;
    d[i + 3] = oa * 255;
    this.g[i >> 2] = this.g[i >> 2]! * (1 - a) + glow * 255 * a;
  }
  fill(x0: number, y0: number, x1: number, y1: number, fn: (x: number, y: number) => C | null, a = 1, glow = 0) {
    const ax = Math.max(0, Math.floor(x0));
    const ay = Math.max(0, Math.floor(y0));
    const bx = Math.min(this.w, Math.ceil(x1));
    const by = Math.min(this.h, Math.ceil(y1));
    for (let y = ay; y < by; y++)
      for (let x = ax; x < bx; x++) {
        const c = fn(x, y);
        if (c) this.put(x, y, c, a, glow);
      }
  }
  rect(x: number, y: number, w: number, h: number, c: Fill, a = 1, glow = 0) {
    const fx = Math.round(x);
    const fy = Math.round(y);
    this.fill(fx, fy, fx + Math.round(w), fy + Math.round(h), typeof c === "function" ? c : () => c, a, glow);
  }
  plate(x: number, y: number, w: number, h: number, r: number, c: Fill, a = 1, glow = 0) {
    const X = Math.round(x);
    const Y = Math.round(y);
    const W = Math.round(w);
    const H = Math.round(h);
    this.fill(
      X,
      Y,
      X + W,
      Y + H,
      (px, py) => {
        const ex = Math.max(r - (px - X + 0.5), px - X + 0.5 - (W - r), 0);
        const ey = Math.max(r - (py - Y + 0.5), py - Y + 0.5 - (H - r), 0);
        if (ex * ex + ey * ey > r * r) return null;
        return typeof c === "function" ? c(px, py) : c;
      },
      a,
      glow,
    );
  }
  ell(cx: number, cy: number, rx: number, ry: number, c: Fill, a = 1, glow = 0) {
    this.fill(cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 ? (typeof c === "function" ? c(x, y) : c) : null), a, glow);
  }
  cap(x0: number, y0: number, x1: number, y1: number, r0: number, r1: number, c: Fill, a = 1, glow = 0) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1e-6;
    const m = Math.max(r0, r1) + 1;
    this.fill(
      Math.min(x0, x1) - m,
      Math.min(y0, y1) - m,
      Math.max(x0, x1) + m,
      Math.max(y0, y1) + m,
      (x, y) => {
        const px = x + 0.5 - x0;
        const py = y + 0.5 - y0;
        const t = clamp((px * dx + py * dy) / l2);
        const r = r0 + (r1 - r0) * t;
        const ex = px - dx * t;
        const ey = py - dy * t;
        return ex * ex + ey * ey <= r * r ? (typeof c === "function" ? c(x, y) : c) : null;
      },
      a,
      glow,
    );
  }
  poly(pts: readonly Pt[], c: Fill, a = 1, glow = 0) {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    this.fill(
      Math.min(...xs),
      Math.min(...ys),
      Math.max(...xs) + 1,
      Math.max(...ys) + 1,
      (x, y) => {
        const px = x + 0.5;
        const py = y + 0.5;
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i]!;
          const [xj, yj] = pts[j]!;
          if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
        }
        return inside ? (typeof c === "function" ? c(x, y) : c) : null;
      },
      a,
      glow,
    );
  }
  blit(src: Layer, dx: number, dy: number, o: { a?: number; flip?: boolean; shift?: (row: number) => number; tint?: (c: C) => C; clipY?: number; from?: number } = {}) {
    const X = Math.round(dx);
    const Y = Math.round(dy);
    const a = o.a ?? 1;
    if (src.x1 < 0) return;
    const from = Math.max(src.y0, -Y, o.from ?? 0);
    const to = Math.min(src.y1 + 1, (o.clipY ?? this.h) - Y, this.h - Y);
    for (let sy = from; sy < to; sy++) {
      const sh = o.shift ? Math.round(o.shift(sy)) : 0;
      const sx0 = o.flip ? src.w - 1 - src.x1 : src.x0;
      const sx1 = o.flip ? src.w - 1 - src.x0 : src.x1;
      for (let sx = sx0; sx <= sx1; sx++) {
        const si = sy * src.w + (o.flip ? src.w - 1 - sx : sx);
        const sa = src.d[si * 4 + 3]!;
        if (!sa) continue;
        const x = X + sx + sh;
        if (x < 0 || x >= this.w) continue;
        let c: C = [src.d[si * 4]!, src.d[si * 4 + 1]!, src.d[si * 4 + 2]!];
        if (o.tint) c = o.tint(c);
        this.put(x, Y + sy, c, (sa / 255) * a, src.g[si]! / 255);
      }
    }
  }
  spin(src: Layer, cx: number, cy: number, rot: number, sx = 1, sy = sx, o: { a?: number; clipY?: number } = {}) {
    const co = Math.cos(rot);
    const si = Math.sin(rot);
    const r = Math.hypot((src.w * sx) / 2, (src.h * sy) / 2) + 1;
    const y1 = Math.min(this.h, o.clipY ?? this.h, Math.ceil(cy + r));
    for (let y = Math.max(0, Math.floor(cy - r)); y < y1; y++)
      for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(this.w, Math.ceil(cx + r)); x++) {
        const px = x + 0.5 - cx;
        const py = y + 0.5 - cy;
        const u = Math.floor((px * co + py * si) / sx + src.w / 2);
        const v = Math.floor((-px * si + py * co) / sy + src.h / 2);
        if (u < 0 || v < 0 || u >= src.w || v >= src.h) continue;
        const i = v * src.w + u;
        const sa = src.d[i * 4 + 3]!;
        if (sa) this.put(x, y, [src.d[i * 4]!, src.d[i * 4 + 1]!, src.d[i * 4 + 2]!], (sa / 255) * (o.a ?? 1), src.g[i]! / 255);
      }
  }
  edge(o: { outline?: C; rim?: C; rimA?: number; shade?: C; shadeA?: number }) {
    const { w, h, d } = this;
    if (this.x1 < 0) return this;
    const ax = Math.max(0, this.x0 - 1);
    const ay = Math.max(0, this.y0 - 1);
    const bx = Math.min(w - 1, this.x1 + 1);
    const by = Math.min(h - 1, this.y1 + 1);
    const on = new Uint8Array(w * h);
    for (let y = ay; y <= by; y++) for (let i = y * w + ax; i <= y * w + bx; i++) on[i] = d[i * 4 + 3]! > 127 ? 1 : 0;
    const at = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : on[y * w + x]!);
    for (let y = ay; y <= by; y++)
      for (let x = ax; x <= bx; x++) {
        const i = y * w + x;
        if (on[i]) {
          if (this.g[i]! > 90) continue;
          if (o.rim && (!at(x - 1, y) || !at(x, y - 1)) && x > 0 && y > 0) this.put(x, y, o.rim, o.rimA ?? 0.6);
          else if (o.shade && (!at(x + 1, y) || !at(x, y + 1)) && x < w - 1 && y < h - 1) this.put(x, y, o.shade, o.shadeA ?? 0.4);
        } else if (o.outline && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.put(x, y, o.outline);
      }
    return this;
  }
}

const stage = new Layer(LW, LH);
export const RIM = hex("#FFD9A0");
export const INK = hex("#1A1130");
export const obj = (dst: Layer, draw: (t: Layer) => void, o: { outline?: C | null; rim?: C; rimA?: number; shade?: C; shadeA?: number; a?: number; clipY?: number } = {}) => {
  stage.clear();
  draw(stage);
  stage.edge({ outline: o.outline === null ? undefined : (o.outline ?? INK), rim: o.rim ?? RIM, rimA: o.rimA ?? 0.55, shade: o.shade ?? hex("#3A1F58"), shadeA: o.shadeA ?? 0.35 });
  dst.blit(stage, 0, 0, { a: o.a, clipY: o.clipY });
};

const cache = new Map<string, Layer>();
export const baked = (key: string, w: number, h: number, draw: (l: Layer) => void) => {
  let l = cache.get(key);
  if (!l) {
    l = new Layer(w, h);
    draw(l);
    cache.set(key, l);
  }
  return l;
};

const FACE: Record<string, [number, string]> = {
  A: [0, ".#####.|#######|##...##|##...##|##...##|#######|#######|##...##|##...##|##...##"],
  B: [0, "######.|#######|##...##|##...##|######.|######.|##...##|##...##|#######|######."],
  C: [0, ".#####.|#######|##...##|##.....|##.....|##.....|##.....|##...##|#######|.#####."],
  D: [0, "######.|#######|##...##|##...##|##...##|##...##|##...##|##...##|#######|######."],
  E: [0, "######|######|##....|##....|#####.|#####.|##....|##....|######|######"],
  F: [0, "######|######|##....|##....|#####.|#####.|##....|##....|##....|##...."],
  G: [0, ".#####.|#######|##...##|##.....|##.....|##.####|##.####|##...##|#######|.#####."],
  H: [0, "##...##|##...##|##...##|##...##|#######|#######|##...##|##...##|##...##|##...##"],
  I: [0, "##|##|##|##|##|##|##|##|##|##"],
  J: [0, "....##|....##|....##|....##|....##|....##|##..##|##..##|######|.####."],
  K: [0, "##...##|##..###|##.###.|#####..|####...|####...|#####..|##.###.|##..###|##...##"],
  L: [0, "##....|##....|##....|##....|##....|##....|##....|##....|######|######"],
  M: [0, "##....##|###..###|########|########|##.##.##|##.##.##|##....##|##....##|##....##|##....##"],
  N: [0, "##...##|###..##|####.##|####.##|#######|##.####|##.####|##..###|##...##|##...##"],
  O: [0, ".#####.|#######|##...##|##...##|##...##|##...##|##...##|##...##|#######|.#####."],
  P: [0, "######.|#######|##...##|##...##|#######|######.|##.....|##.....|##.....|##....."],
  Q: [0, ".#####.|#######|##...##|##...##|##...##|##...##|##.#.##|##.####|######.|.###.##"],
  R: [0, "######.|#######|##...##|##...##|#######|######.|##.###.|##..###|##...##|##...##"],
  S: [0, ".#####.|#######|##...##|##.....|######.|.######|.....##|##...##|#######|.#####."],
  T: [0, "########|########|...##...|...##...|...##...|...##...|...##...|...##...|...##...|...##..."],
  U: [0, "##...##|##...##|##...##|##...##|##...##|##...##|##...##|##...##|#######|.#####."],
  V: [0, "##....##|##....##|##....##|##....##|.##..##.|.##..##.|.##..##.|..####..|..####..|...##..."],
  W: [0, "##....##|##....##|##....##|##....##|##.##.##|##.##.##|########|########|###..###|##....##"],
  X: [0, "##...##|##...##|.##.##.|.##.##.|..###..|..###..|.##.##.|.##.##.|##...##|##...##"],
  Y: [0, "##....##|##....##|.##..##.|.##..##.|..####..|...##...|...##...|...##...|...##...|...##..."],
  Z: [0, "#######|#######|....###|...###.|..###..|..###..|.###...|###....|#######|#######"],
  a: [3, ".####.|.#####|....##|.#####|##..##|######|.#####"],
  b: [0, "##....|##....|##....|#####.|######|##..##|##..##|##..##|######|#####."],
  c: [3, ".####|#####|##...|##...|##...|#####|.####"],
  d: [0, "....##|....##|....##|.#####|######|##..##|##..##|##..##|######|.#####"],
  e: [3, ".####.|######|##..##|######|##....|######|.#####"],
  f: [0, "..###|.####|.##..|#####|#####|.##..|.##..|.##..|.##..|.##.."],
  g: [3, ".#####|######|##..##|##..##|######|.#####|....##|#####.|####.."],
  h: [0, "##....|##....|##....|#####.|######|##..##|##..##|##..##|##..##|##..##"],
  i: [0, "##|##|..|##|##|##|##|##|##|##"],
  j: [0, "...##|...##|.....|...##|...##|...##|...##|...##|...##|...##|##.##|#####|.###."],
  k: [0, "##....|##....|##....|##..##|##.###|#####.|####..|#####.|##.###|##..##"],
  l: [0, "##|##|##|##|##|##|##|##|##|##"],
  m: [3, "#########.|##########|##..##..##|##..##..##|##..##..##|##..##..##|##..##..##"],
  n: [3, "#####.|######|##..##|##..##|##..##|##..##|##..##"],
  o: [3, ".####.|######|##..##|##..##|##..##|######|.####."],
  p: [3, "#####.|######|##..##|##..##|##..##|######|#####.|##....|##....|##...."],
  q: [3, ".#####|######|##..##|##..##|##..##|######|.#####|....##|....##|....##"],
  r: [3, "##.##|#####|###..|##...|##...|##...|##..."],
  s: [3, ".#####|######|##....|.####.|....##|######|#####."],
  t: [1, ".##..|.##..|#####|#####|.##..|.##..|.##..|.####|..###"],
  u: [3, "##..##|##..##|##..##|##..##|##..##|######|.#####"],
  v: [3, "##..##|##..##|##..##|##..##|.####.|.####.|..##.."],
  w: [3, "##..##..##|##..##..##|##..##..##|##..##..##|##########|.########.|..##..##.."],
  x: [3, "##..##|##..##|.####.|..##..|.####.|##..##|##..##"],
  y: [3, "##..##|##..##|##..##|##..##|######|.#####|....##|#####.|####.."],
  z: [3, "######|######|...##.|..##..|.##...|######|######"],
  ".": [8, "##|##"],
  ",": [8, "##|##|.#|#."],
  "?": [0, ".#####.|#######|##...##|....###|...###.|..###..|..##...|.......|..##...|..##..."],
  "!": [0, "##|##|##|##|##|##|##|..|##|##"],
  "'": [0, "##|##|.#|#."],
  ":": [3, "##|##|..|..|..|##|##"],
  "-": [5, "#####|#####"],
  ">": [0, "##.....|####...|#####..|######.|#######|#######|######.|#####..|####...|##....."],
};
const SPACE = 4;
const glyph = (ch: string) => {
  const g = FACE[ch];
  if (!g) throw new Error(`no glyph ${ch}`);
  return { top: g[0], rows: g[1].split("|") };
};
export const advance = (ch: string) => (ch === " " ? SPACE : glyph(ch).rows[0]!.length + 1);
export const textW = (s: string, k = 1) => ([...s].reduce((a, ch) => a + advance(ch), 0) - 1) * k;

const SQUARE = "BDEFPRL";
const masks = new Map<string, { w: number; h: number; m: Uint8Array }>();
const mask = (s: string, k: number) => {
  const key = `${k}|${s}`;
  const hit = masks.get(key);
  if (hit) return hit;
  const w = textW(s) + 2;
  const h = 15;
  const b = new Uint8Array(w * h);
  let x = 1;
  for (const ch of s) {
    if (ch !== " ") {
      const g = glyph(ch);
      g.rows.forEach((row, ry) => [...row].forEach((v, rx) => v === "#" && (b[(ry + g.top + 1) * w + x + rx] = rx === 0 && SQUARE.includes(ch) ? 2 : 1)));
    }
    x += advance(ch);
  }
  const at = (px: number, py: number) => (px < 0 || py < 0 || px >= w || py >= h || !b[py * w + px] ? 0 : 1);
  const W = w * k;
  const H = h * k;
  const m = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let X = 0; X < W; X++) {
      const sx = Math.floor(X / k);
      const sy = Math.floor(y / k);
      if (k === 1 || b[sy * w + sx] === 2) {
        m[y * W + X] = at(sx, sy);
        continue;
      }
      if (k === 2) {
        const p = at(sx, sy);
        const up = at(sx, sy - 1);
        const dn = at(sx, sy + 1);
        const lf = at(sx - 1, sy);
        const rt = at(sx + 1, sy);
        const h1 = X % 2 ? rt : lf;
        const v1 = y % 2 ? dn : up;
        const h2 = X % 2 ? lf : rt;
        const v2 = y % 2 ? up : dn;
        m[y * W + X] = h1 === v1 && h1 !== v2 && v1 !== h2 ? h1 : p;
        continue;
      }
      const fx = (X + 0.5) / k - 0.5;
      const fy = (y + 0.5) / k - 0.5;
      const ix = Math.floor(fx);
      const iy = Math.floor(fy);
      const u = fx - ix;
      const v = fy - iy;
      m[y * W + X] = at(ix, iy) * (1 - u) * (1 - v) + at(ix + 1, iy) * u * (1 - v) + at(ix, iy + 1) * (1 - u) * v + at(ix + 1, iy + 1) * u * v > 0.47 ? 1 : 0;
    }
  const out = { w: W, h: H, m };
  masks.set(key, out);
  return out;
};

export type TextStyle = { k?: number; fill?: C | readonly C[]; hi?: C; lo?: C; depth?: number; side?: C; outline?: C; ow?: number; glow?: number; align?: "left" | "center" | "right"; a?: number };
const PAD = 8;
export const textLayer = (s: string, st: TextStyle) => {
  const k = st.k ?? 1;
  const key = `T|${s}|${JSON.stringify(st)}`;
  const m = mask(s, k);
  const depth = st.depth ?? 0;
  return baked(key, m.w + PAD * 2, m.h + PAD * 2 + depth, (l) => {
    const fill = st.fill ?? hex("#FFF6E0");
    const bands = Array.isArray(fill[0]) ? (fill as readonly C[]) : [fill as C];
    const on = (x: number, y: number) => (x < 0 || y < 0 || x >= m.w || y >= m.h ? 0 : m.m[y * m.w + x]!);
    for (let d = depth; d > 0; d--) for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (on(x, y)) l.put(x + PAD, y + PAD + d, st.side ?? INK, 1, (st.glow ?? 0) * 0.5);
    for (let y = 0; y < m.h; y++)
      for (let x = 0; x < m.w; x++) {
        if (!on(x, y)) continue;
        let c = bands.length === 1 ? bands[0]! : ramp(bands, clamp((y / k - 1) / 10), x, y, 0.4);
        if (st.hi && !on(x, y - 1)) c = st.hi;
        else if (st.lo && !on(x, y + 1)) c = st.lo;
        l.put(x + PAD, y + PAD, c, 1, st.glow ?? 0);
      }
    if (st.outline) for (let n = 0; n < (st.ow ?? 1); n++) l.edge({ outline: st.outline });
  });
};
export const text = (dst: Layer, s: string, x: number, y: number, st: TextStyle = {}) => {
  const k = st.k ?? 1;
  const w = textW(s, k);
  const left = st.align === "center" ? x - w / 2 : st.align === "right" ? x - w : x;
  const { a, align: _align, ...rest } = st;
  dst.blit(textLayer(s, rest), Math.round(left) - PAD - k, Math.round(y) - PAD - k, { a });
  return w;
};
export const letters = (dst: Layer, s: string, x: number, y: number, st: TextStyle, move: (i: number) => { x?: number; y?: number; on?: boolean; st?: TextStyle } | null) => {
  const k = st.k ?? 1;
  let cx = st.align === "center" ? x - textW(s, k) / 2 : x;
  [...s].forEach((ch, i) => {
    if (ch !== " ") {
      const m = move(i);
      if (m && m.on !== false) text(dst, ch, Math.round(cx + (m.x ?? 0)), y + (m.y ?? 0), { ...st, ...m.st, align: "left" });
    }
    cx += advance(ch) * k;
  });
};

export type Light = { x: number; y: number; r: number; c: C; p: number; sy?: number };
const acc = new Float32Array(LW * LH * 3);
export const relight = (l: Layer, amb: C, lights: Light[], steps = 5) => {
  const n = LW * LH;
  for (let i = 0; i < n; i++) {
    acc[i * 3] = amb[0];
    acc[i * 3 + 1] = amb[1];
    acc[i * 3 + 2] = amb[2];
  }
  for (const L of lights) {
    const sy = L.sy ?? 1;
    const x0 = Math.max(0, Math.floor(L.x - L.r));
    const x1 = Math.min(LW, Math.ceil(L.x + L.r));
    const y0 = Math.max(0, Math.floor(L.y - L.r * sy));
    const y1 = Math.min(LH, Math.ceil(L.y + L.r * sy));
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const dist = Math.hypot(x - L.x, (y - L.y) / sy) / L.r;
        if (dist >= 1) continue;
        const q = Math.floor((1 - dist) ** 1.6 * steps + bayer(x, y) * 0.9) / steps;
        if (q <= 0) continue;
        const i = (y * LW + x) * 3;
        acc[i] = acc[i]! + (L.c[0] / 255) * q * L.p;
        acc[i + 1] = acc[i + 1]! + (L.c[1] / 255) * q * L.p;
        acc[i + 2] = acc[i + 2]! + (L.c[2] / 255) * q * L.p;
      }
  }
  const d = l.d;
  for (let i = 0; i < n; i++) {
    const e = l.g[i]! / 255;
    for (let k = 0; k < 3; k++) d[i * 4 + k] = d[i * 4 + k]! * (e + (1 - e) * acc[i * 3 + k]!);
  }
};

const BW = 54;
const BH = 96;
const BS = 5;
export const bloomOf = (l: Layer) => {
  let buf = new Float32Array(BW * BH * 3);
  for (let y = 0; y < LH; y++)
    for (let x = 0; x < LW; x++) {
      const g = l.g[y * LW + x]!;
      if (g < 40) continue;
      const i = (y * LW + x) * 4;
      const j = (Math.floor(y / BS) * BW + Math.floor(x / BS)) * 3;
      const k = g / 255 / (BS * BS);
      buf[j] = buf[j]! + l.d[i]! * k;
      buf[j + 1] = buf[j + 1]! + l.d[i + 1]! * k;
      buf[j + 2] = buf[j + 2]! + l.d[i + 2]! * k;
    }
  for (let pass = 0; pass < 3; pass++)
    for (const [ox, oy] of [
      [1, 0],
      [0, 1],
    ] as const) {
      const out = new Float32Array(buf.length);
      for (let y = 0; y < BH; y++)
        for (let x = 0; x < BW; x++)
          for (let k = -2; k <= 2; k++) {
            const sx = clamp(x + ox * k, 0, BW - 1);
            const sy = clamp(y + oy * k, 0, BH - 1);
            const a = (y * BW + x) * 3;
            const b = (sy * BW + sx) * 3;
            out[a] = out[a]! + buf[b]! / 5;
            out[a + 1] = out[a + 1]! + buf[b + 1]! / 5;
            out[a + 2] = out[a + 2]! + buf[b + 2]! / 5;
          }
      buf = out;
    }
  const d = new Uint8ClampedArray(BW * BH * 4);
  for (let i = 0; i < BW * BH; i++) {
    d[i * 4] = buf[i * 3]!;
    d[i * 4 + 1] = buf[i * 3 + 1]!;
    d[i * 4 + 2] = buf[i * 3 + 2]!;
    d[i * 4 + 3] = 255;
  }
  return { d, w: BW, h: BH };
};

export type Frame = { world: Layer; ui: Layer; bloom: number };

const jolted = new Uint8ClampedArray(LW * LH * 4);
export const jolt = (l: Layer, dx: number, dy: number) => {
  const X = Math.round(dx);
  const Y = Math.round(dy);
  if (!X && !Y) return;
  jolted.set(l.d);
  for (let y = 0; y < LH; y++)
    for (let x = 0; x < LW; x++) {
      const s = (clamp(y - Y, 0, LH - 1) * LW + clamp(x - X, 0, LW - 1)) * 4;
      const i = (y * LW + x) * 4;
      l.d[i] = jolted[s]!;
      l.d[i + 1] = jolted[s + 1]!;
      l.d[i + 2] = jolted[s + 2]!;
    }
};

const paint = (cv: HTMLCanvasElement | null, d: Uint8ClampedArray, w: number, h: number) => {
  const ctx = cv?.getContext("2d");
  if (!ctx) return;
  const im = ctx.createImageData(w, h);
  im.data.set(d);
  ctx.putImageData(im, 0, 0);
};

export const PixelScreen: React.FC<{ f: number; draw: (f: number) => Frame }> = ({ f, draw }) => {
  const world = useRef<HTMLCanvasElement>(null);
  const glow = useRef<HTMLCanvasElement>(null);
  const ui = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const out = draw(f);
    paint(world.current, out.world.d, LW, LH);
    paint(ui.current, out.ui.d, LW, LH);
    const b = bloomOf(out.world);
    paint(glow.current, b.d, b.w, b.h);
    if (glow.current) glow.current.style.opacity = String(out.bloom);
  }, [f, draw]);
  const full: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0D0920" }}>
      <canvas ref={world} width={LW} height={LH} style={{ ...full, imageRendering: "pixelated" }} />
      <canvas ref={glow} width={BW} height={BH} style={{ ...full, mixBlendMode: "screen" }} />
      <canvas ref={ui} width={LW} height={LH} style={{ ...full, imageRendering: "pixelated" }} />
    </AbsoluteFill>
  );
};
