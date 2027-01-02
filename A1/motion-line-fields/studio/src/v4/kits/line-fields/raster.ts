import { chance, clamp } from "./ease";
import { FH, FieldAt, FW } from "./film";

/** The lines are worked out for every pixel from their distance to it, never drawn as strokes: exact edges at any angle, shift or bend, the same in every render. */
export type Mask = { a: Float32Array; x0: number; y0: number; x1: number; y1: number };
export type Masks = { relief: (Mask & { weight: number })[]; swell: (Mask & { weight: number; to: number })[]; inside?: Mask; outside?: Mask };
const PIECE = 150;
/** The raster: W x H points, each `h` px of the film wide. A draft of half size has half the points, so it is quick and just as exact. */
export type Grid = { W: number; H: number; h: number };
export const gridOf = (scale: number): Grid => { const k = scale < 1 && Number.isInteger(FW * scale) && Number.isInteger(FH * scale) ? scale : 1; return { W: FW * k, H: FH * k, h: 1 / k }; };

/** How much of a pixel is ink, 0 to 1. d: distance to the middle of the nearest line, p pitch, w thickness, g px of d per pixel. */
const cover = (d: number, p: number, w: number, g: number) => {
  const a = Math.abs(d), h = w / 2, near = (h - a) / g + 0.5, far = (h - (p - a)) / g + 0.5;
  return clamp((near < 0 ? 0 : near > 1 ? 1 : near) + (far < 0 ? 0 : far > 1 ? 1 : far));
};

/** Writes the share of ink of one field into `out`, and gives back the rows it has touched. Loose lines are not in it. */
export const coverage = (q: FieldAt, m: Masks, out: Float32Array, { W, H, h }: Grid = gridOf(1)): [number, number] => {
  const t = (q.angle * Math.PI) / 180, nx = -Math.sin(t), ny = Math.cos(t), vx = ny, vy = -nx, p = q.pitch, w0 = q.line;
  const [bx, by, bw, bh] = q.box, X0 = Math.max(0, Math.floor(bx / h)), X1 = Math.min(W, Math.ceil((bx + bw) / h)), Y0 = Math.max(0, Math.floor(by / h)), Y1 = Math.min(H, Math.ceil((by + bh) / h));
  if ((w0 <= 0.01 && !m.swell.length) || Y1 <= Y0 || X1 <= X0) return [0, 0];
  out.fill(0, Y0 * W, Y1 * W);
  const gone = new Set(q.loose.map((l) => l.line));
  const bends = q.bend, free = bends.filter((b) => b.kind === "round");
  const D = (x: number, y: number, u: number, v: number) => {
    let d = 0;
    for (const b of bends) {
      if (b.kind === "wave") { d += b.by * Math.sin((2 * Math.PI * (v - b.run)) / b.long); continue; }
      const ex = x - b.x, ey = y - b.y, r2 = ex * ex + ey * ey;
      if (b.kind === "bump") d += b.by * Math.exp((-r2 / (b.r * b.r)) * 2);
      else if (b.kind === "ring") { const r = Math.sqrt(r2); d += b.by * Math.sin((2 * Math.PI * (r - b.run)) / b.long) * Math.exp(-r / b.r); }
      else { const R2 = b.r * b.r * b.by, e = ex * nx + ey * ny; d += r2 > R2 ? (e * R2) / r2 : e; }
    }
    return d;
  };
  // everything by chance is written into tables first: 64 pieces for each line in reach
  const wild = q.restless, K0 = -260, KN = 520, P = 64, LIM = 32 * PIECE;
  const sh = new Float64Array(wild ? KN : 0), tl = new Float64Array(sh.length), to = new Float64Array(sh.length), ph = new Float64Array(sh.length), jp = new Float64Array(sh.length * P);
  if (wild) for (let i = 0; i < KN; i++) { const k = i + K0, a = q.unrest!(k); sh[i] = (chance(k, 3) - 0.5) * 2 * a.tilt; tl[i] = ((chance(k, 7) - 0.5) * 0.024 * a.tilt) / p; to[i] = a.torn; ph[i] = chance(k, 11); if (a.torn > 1e-4) for (let j = 0; j < P; j++) jp[i * P + j] = (chance(j - 32 + k * 57, 5) - 0.5) * 1.7 * a.torn; }
  const inkAt = (u: number, v: number, w: number, g: number) => {
    const c = u / p, k = Math.round(c);
    if (!wild) { if (gone.size && gone.has(k)) { const d = Math.abs((c - k) * p), e = ((w / 2 - (p - d)) / g) + 0.5; return e > 0 ? Math.min(1, e) : 0; } return cover((c - k) * p, p, w, g); }
    let best = 0;
    for (let i = k - 2; i <= k + 2; i++) {
      const n = i - K0; if (n < 0 || n >= KN || (gone.size && gone.has(i))) continue;
      let s = sh[n]! + tl[n]! * v, open = 1; const torn = to[n]!;
      if (torn > 1e-4) { const e = clamp(v, 1 - LIM, LIM - PIECE - 1) / PIECE + ph[n]!, j = Math.floor(e); s += jp[n * P + j + 32]!; if (torn > 0.15 && (e - j) * PIECE < 5 * torn) open = 0; }
      const e = ((w / 2 - Math.abs((c - i - s) * p)) / g + 0.5) * open; if (e > best) best = e;
    }
    return best > 1 ? 1 : best;
  };
  // level lines without any form in the row are the same from side to side
  const plain = Math.abs(nx) < 1e-9 && !q.disc && !bends.length && !m.inside && !m.outside && !wild;
  for (let y = Y0; y < Y1; y++) {
    const cy = (y + 0.5) * h, ry = Math.min(1, (cy - by) / h + 0.5, (by + bh - cy) / h + 0.5); if (ry <= 0) continue;
    const row = y * W, sw = m.swell.filter((s) => y >= s.y0 && y < s.y1 && Math.abs(s.weight) > 1e-4), re = m.relief.filter((s) => y >= s.y0 && y < s.y1 && Math.abs(s.weight) > 1e-5);
    if (plain && !sw.length && !re.length) {
      const c = inkAt((cy - q.y) * ny - q.slide, 0, w0, h) * ry;
      if (c > 0) { out.fill(c, row + X0, row + X1); out[row + X0] = c * clamp(X0 + 1 - bx / h); out[row + X1 - 1] = c * clamp((bx + bw) / h - X1 + 1); }
      continue;
    }
    for (let x = X0; x < X1; x++) {
      const cx = (x + 0.5) * h; let keep = Math.min(ry, (cx - bx) / h + 0.5, (bx + bw - cx) / h + 0.5); if (keep <= 0) continue;
      if (keep > 1) keep = 1;
      if (q.disc) { const e = (q.disc[2] - Math.hypot(cx - q.disc[0], cy - q.disc[1])) / h + 0.5; if (e <= 0) continue; if (e < 1) keep *= e; }
      for (const b of free) { const e = (Math.hypot(cx - b.x, cy - b.y) - b.r * Math.sqrt(Math.max(0, b.by))) / h + 0.5; if (e < 1) keep *= Math.max(0, e); }
      if (m.inside) keep *= m.inside.a[row + x]!;
      if (m.outside) keep *= 1 - m.outside.a[row + x]!;
      if (keep <= 0) continue;
      const u0 = (cx - q.x) * nx + (cy - q.y) * ny, v = (cx - q.x) * vx + (cy - q.y) * vy;
      let u = u0 - q.slide, g = Math.abs(nx) + Math.abs(ny) > 1.2 ? 1.1 : 1;
      if (bends.length) { const d = D(cx, cy, u0, v), gx = nx - (D(cx + 1, cy, u0 + nx, v + vx) - d), gy = ny - (D(cx, cy + 1, u0 + ny, v + vy) - d); u -= d; g *= Math.max(0.35, Math.sqrt(gx * gx + gy * gy)); }
      g *= h;
      let w = w0;
      for (const s of sw) { const e = s.a[row + x]! * s.weight; if (e) w += (s.to - w0) * e; }
      let c = -1;
      for (const s of re) { const e = s.a[row + x]!; if (e > 0) { if (c < 0) c = e < 1 ? inkAt(u, v, w, g) : 0; c = c * (1 - e) + inkAt(u - s.weight * p, v, w, g) * e; } }
      if (c < 0) c = inkAt(u, v, w, g);
      out[row + x] = c * keep;
    }
  }
  return [Y0, Y1];
};
/** One loose line, ends cut square. Gives back the rows it has touched. */
export const looseLine = (q: FieldAt, l: FieldAt["loose"][number], out: Float32Array, { W, H, h }: Grid = gridOf(1)): [number, number] => {
  const t = ((q.angle + l.turn) * Math.PI) / 180, nx = -Math.sin(t), ny = Math.cos(t), t0 = (q.angle * Math.PI) / 180, o = l.line * q.pitch + q.slide + l.shift;
  const px = q.x - Math.sin(t0) * o, py = q.y + Math.cos(t0) * o, r = l.w / 2;
  if (l.w <= 0.01 || l.b <= l.a) return [0, 0];
  // the four corners say which rows and columns to look at
  const cor = [[l.a, -r], [l.a, r], [l.b, -r], [l.b, r]].map(([v, u]) => [px + v! * ny + u! * nx, py - v! * nx + u! * ny]), lim = (k: number, n: number) => [Math.max(0, Math.floor(Math.min(...cor.map((c) => c[k]!)) / h) - 1), Math.min(n, Math.ceil(Math.max(...cor.map((c) => c[k]!)) / h) + 1)] as const;
  const [x0, x1] = lim(0, W), [y0, y1] = lim(1, H);
  if (y1 <= y0) return [0, 0];
  out.fill(0, y0 * W, y1 * W);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const ex = (x + 0.5) * h - px, ey = (y + 0.5) * h - py, d = Math.abs(ex * nx + ey * ny), v = ex * ny - ey * nx, c = Math.min(r - d, v - l.a, l.b - v) / h + 0.5; if (c > 0) out[y * W + x] = c > 1 ? 1 : c; }
  return [y0, y1];
};
/** Three box blurs, as good as a round one. */
export const blur = (a: Float32Array, px: number, { W, H, h }: Grid = gridOf(1)) => {
  const r = Math.max(1, Math.round(px / 1.7 / h)), n = 2 * r + 1, tmp = new Float32Array(a.length);
  const pass = (src: Float32Array, dst: Float32Array, count: number, len: number, step: number, jump: number) => { for (let i = 0; i < count; i++) { const o = i * jump; let s = 0; for (let k = 0; k < r; k++) s += src[o + k * step]!; for (let k = 0; k < len; k++) { if (k + r < len) s += src[o + (k + r) * step]!; if (k - r - 1 >= 0) s -= src[o + (k - r - 1) * step]!; dst[o + k * step] = s / n; } } };
  for (let i = 0; i < 3; i++) { pass(a, tmp, H, W, 1, W); pass(tmp, a, W, H, W, 1); }
};
