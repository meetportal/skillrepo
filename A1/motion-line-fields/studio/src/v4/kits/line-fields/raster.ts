import { chance, clamp } from "./ease";
import { FH, FieldAt, FW } from "./film";

/** The lines are worked out for every pixel from their distance to it, never drawn as strokes: exact edges at any angle, shift or bend, the same in every render. */
export type Mask = { a: Float32Array; x0: number; y0: number; x1: number; y1: number };
export type Masks = { relief: (Mask & { weight: number })[]; swell: (Mask & { weight: number; to: number })[]; inside?: Mask; outside?: Mask };
const PIECE = 150;

/** How much of a pixel is ink, 0 to 1. d: distance to the middle of the nearest line, p pitch, w thickness, g px of d per pixel. */
const cover = (d: number, p: number, w: number, g: number) => {
  const a = Math.abs(d), h = w / 2, near = (h - a) / g + 0.5, far = (h - (p - a)) / g + 0.5;
  return clamp((near < 0 ? 0 : near > 1 ? 1 : near) + (far < 0 ? 0 : far > 1 ? 1 : far));
};

/** Writes the share of ink of one field into `out` (1080 x 1920). Loose lines are not in it. */
export const coverage = (q: FieldAt, m: Masks, out: Float32Array) => {
  const t = (q.angle * Math.PI) / 180, nx = -Math.sin(t), ny = Math.cos(t), vx = ny, vy = -nx, p = q.pitch, w0 = q.line;
  const [bx, by, bw, bh] = q.box, X0 = Math.max(0, Math.floor(bx)), X1 = Math.min(FW, Math.ceil(bx + bw)), Y0 = Math.max(0, Math.floor(by)), Y1 = Math.min(FH, Math.ceil(by + bh));
  out.fill(0);
  if (w0 <= 0.01 && !m.swell.length) return;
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
  const wild = q.restless, memo = new Map<number, { tilt: number; torn: number; s: number; r: number }>();
  const own = (k: number) => { let o = memo.get(k); if (!o) { const a = q.unrest!(k); memo.set(k, (o = { ...a, s: (chance(k, 3) - 0.5) * 2 * a.tilt, r: (chance(k, 7) - 0.5) * 0.004 * a.tilt })); } return o; };
  // across a line that is torn: every piece has its own jump, with a short clean cut between two pieces
  const jump = (k: number, v: number, a: number) => { const s = v / PIECE + chance(k, 11), i = Math.floor(s), c = chance(i + k * 57, 5); return { o: (c - 0.5) * 1.7 * a, open: a > 0.15 && (s - i) * PIECE < 5 * a ? 0 : 1 }; };
  const inkAt = (u: number, v: number, w: number, g: number) => {
    const c = u / p, k = Math.round(c);
    if (!wild) { if (gone.size && gone.has(k)) { const d = Math.abs((c - k) * p), e = ((w / 2 - (p - d)) / g) + 0.5; return e > 0 ? Math.min(1, e) : 0; } return cover((c - k) * p, p, w, g); }
    let best = 0;
    for (let i = k - 2; i <= k + 2; i++) {
      if (gone.has(i)) continue;
      const o = own(i); let s = o.s + (o.r * v) / p * 6, open = 1;
      if (o.torn > 1e-4) { const j = jump(i, v, o.torn); s += j.o; open = j.open; }
      const e = ((w / 2 - Math.abs((c - i - s) * p)) / g + 0.5) * open; if (e > best) best = e;
    }
    return best > 1 ? 1 : best;
  };
  // level lines without any form in the row are the same from side to side
  const plain = Math.abs(nx) < 1e-9 && !q.disc && !bends.length && !m.inside && !m.outside && !wild;
  for (let y = Y0; y < Y1; y++) {
    const cy = y + 0.5, ry = Math.min(1, cy - by + 0.5, by + bh - cy + 0.5); if (ry <= 0) continue;
    const row = y * FW, sw = m.swell.filter((s) => y >= s.y0 && y < s.y1 && Math.abs(s.weight) > 1e-4), re = m.relief.filter((s) => y >= s.y0 && y < s.y1 && Math.abs(s.weight) > 1e-5);
    if (plain && !sw.length && !re.length) {
      const c = inkAt((cy - q.y) * ny - q.slide, 0, w0, 1) * ry;
      if (c > 0) { out.fill(c, row + X0, row + X1); out[row + X0] = c * clamp(X0 + 1 - bx); out[row + X1 - 1] = c * clamp(bx + bw - X1 + 1); }
      continue;
    }
    for (let x = X0; x < X1; x++) {
      const cx = x + 0.5; let keep = Math.min(ry, cx - bx + 0.5, bx + bw - cx + 0.5); if (keep <= 0) continue;
      if (keep > 1) keep = 1;
      if (q.disc) { const e = q.disc[2] - Math.hypot(cx - q.disc[0], cy - q.disc[1]) + 0.5; if (e <= 0) continue; if (e < 1) keep *= e; }
      for (const b of free) { const e = Math.hypot(cx - b.x, cy - b.y) - b.r * Math.sqrt(Math.max(0, b.by)) + 0.5; if (e < 1) keep *= Math.max(0, e); }
      if (m.inside) keep *= m.inside.a[row + x]!;
      if (m.outside) keep *= 1 - m.outside.a[row + x]!;
      if (keep <= 0) continue;
      const u0 = (cx - q.x) * nx + (cy - q.y) * ny, v = (cx - q.x) * vx + (cy - q.y) * vy;
      let u = u0 - q.slide, g = Math.abs(nx) + Math.abs(ny) > 1.2 ? 1.1 : 1;
      if (bends.length) { const d = D(cx, cy, u0, v), gx = nx - (D(cx + 1, cy, u0 + nx, v + vx) - d), gy = ny - (D(cx, cy + 1, u0 + ny, v + vy) - d); u -= d; g *= Math.max(0.35, Math.sqrt(gx * gx + gy * gy)); }
      let w = w0;
      for (const s of sw) { const e = s.a[row + x]! * s.weight; if (e) w += (s.to - w0) * e; }
      let c = -1;
      for (const s of re) { const e = s.a[row + x]!; if (e > 0) { if (c < 0) c = e < 1 ? inkAt(u, v, w, g) : 0; c = c * (1 - e) + inkAt(u - s.weight * p, v, w, g) * e; } }
      if (c < 0) c = inkAt(u, v, w, g);
      out[row + x] = c * keep;
    }
  }
};
/** One loose line on top of what is there. Ends are cut square. */
export const looseLine = (q: FieldAt, l: FieldAt["loose"][number], out: Float32Array) => {
  const t = ((q.angle + l.turn) * Math.PI) / 180, nx = -Math.sin(t), ny = Math.cos(t), t0 = (q.angle * Math.PI) / 180, o = l.line * q.pitch + q.slide + l.shift;
  const px = q.x - Math.sin(t0) * o, py = q.y + Math.cos(t0) * o;
  out.fill(0);
  const reach = (y: number) => { if (Math.abs(nx) < 1e-6) return [0, FW] as const; const a = px + (l.w / 2 + 2 - (y - py) * ny) / nx, b = px + (-l.w / 2 - 2 - (y - py) * ny) / nx; return [Math.max(0, Math.floor(Math.min(a, b))), Math.min(FW, Math.ceil(Math.max(a, b)))] as const; };
  for (let y = 0; y < FH; y++) {
    const [x0, x1] = reach(y + 0.5);
    for (let x = x0; x < x1; x++) { const ex = x + 0.5 - px, ey = y + 0.5 - py, d = Math.abs(ex * nx + ey * ny), v = ex * ny - ey * nx, c = Math.min(l.w / 2 - d + 0.5, v - l.a + 0.5, l.b - v + 0.5); if (c > 0) out[y * FW + x] = c > 1 ? 1 : c; }
  }
};
/** Three box blurs, as good as a round one. */
export const blur = (a: Float32Array, px: number) => {
  const r = Math.max(1, Math.round(px / 1.7)), n = 2 * r + 1, tmp = new Float32Array(a.length);
  const pass = (src: Float32Array, dst: Float32Array, count: number, len: number, step: number, jump: number) => { for (let i = 0; i < count; i++) { const o = i * jump; let s = 0; for (let k = 0; k < r; k++) s += src[o + k * step]!; for (let k = 0; k < len; k++) { if (k + r < len) s += src[o + (k + r) * step]!; if (k - r - 1 >= 0) s -= src[o + (k - r - 1) * step]!; dst[o + k * step] = s / n; } } };
  for (let i = 0; i < 3; i++) { pass(a, tmp, FH, FW, 1, FW); pass(tmp, a, FW, FH, FW, 1); }
};
