import { Film, lightOf, Line, lin3, Lit, setting, shapeAt, shine, view, wordLevels, wordPlace } from "./film";

/** The compositor: everything is added in linear light on float buffers, then one tone curve, then a still dither. No part of a frame depends on another frame. */
const W = 1080, H = 1920, CELL = 4, PAD = 272;                         // glow grid: a cell is 4 px of the picture, with a margin so that light outside the picture still shines in
const GW = (W + 2 * PAD) / CELL, GH = (H + 2 * PAD) / CELL;            // 406 x 616
// wide to narrow: [times halved below the grid, sigma there, brightness beside a full line]
const LAYERS: [number, number, number][] = [[0, 2.1, 0.2], [1, 3.2, 0.07], [2, 4.6, 0.026], [3, 6.2, 0.0085]];
type Buf = { w: number; h: number; d: Float32Array };
const buf = (w: number, h: number): Buf => ({ w, h, d: new Float32Array(w * h * 3) });
const blur = (b: Buf, sigma: number) => {
  const r = Math.ceil(sigma * 2.8), k = Array.from({ length: r + 1 }, (_, i) => Math.exp((-i * i) / (2 * sigma * sigma))), s = k[0]! + 2 * k.slice(1).reduce((a, v) => a + v, 0); k.forEach((v, i) => (k[i] = v / s));
  const { w, h, d } = b, t = new Float32Array(d.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 3, a = d[i]!, e = d[i + 1]!, c = d[i + 2]!; if (a + e + c === 0) continue; for (let q = -r; q <= r; q++) { const X = x + q; if (X < 0 || X >= w) continue; const v = k[q < 0 ? -q : q]!, j = (y * w + X) * 3; t[j]! += a * v; t[j + 1]! += e * v; t[j + 2]! += c * v; } }
  d.fill(0);
  for (let y = 0; y < h; y++) { for (let q = -r; q <= r; q++) { const Y = y + q; if (Y < 0 || Y >= h) continue; const v = k[q < 0 ? -q : q]!; let i = y * w * 3, j = Y * w * 3; for (let x = w * 3; x--; i++, j++) { const a = t[i]!; if (a) d[j]! += a * v; } } }
};
const half = (b: Buf): Buf => { const o = buf(Math.ceil(b.w / 2), Math.ceil(b.h / 2)); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const i = (y * b.w + x) * 3, j = ((y >> 1) * o.w + (x >> 1)) * 3; for (let c = 0; c < 3; c++) o.d[j + c]! += b.d[i + c]! * 0.25; } return o; };
/** Twice the size with a soft filter (3/4, 1/4), so that no grid shows. */
const twice = (b: Buf, into: Buf) => { const { w, h, d } = b, o = into.d; for (let y = 0; y < into.h; y++) { const y0 = Math.min(h - 1, y >> 1), y1 = Math.max(0, Math.min(h - 1, y0 + (y & 1 ? 1 : -1))); for (let x = 0; x < into.w; x++) { const x0 = Math.min(w - 1, x >> 1), x1 = Math.max(0, Math.min(w - 1, x0 + (x & 1 ? 1 : -1))), j = (y * into.w + x) * 3, a = (y0 * w + x0) * 3, e = (y0 * w + x1) * 3, g = (y1 * w + x0) * 3, k = (y1 * w + x1) * 3; for (let c = 0; c < 3; c++) o[j + c]! += 0.5625 * d[a + c]! + 0.1875 * (d[e + c]! + d[g + c]!) + 0.0625 * d[k + c]!; } } };
/** Light of lines, as energy on the grid, to the glow round them. field: a wide version that falls on type. */
const glowOf = (e: Buf): { near: Buf; field: Buf } => {
  const ps: Buf[] = [e]; for (let i = 1; i < 4; i++) ps.push(half(ps[i - 1]!)); const field = buf(ps[2]!.w, ps[2]!.h); let up: Buf | null = null;
  for (let i = 3; i >= 0; i--) { const [lv, sg, v] = LAYERS[i]!, b = { ...ps[lv]!, d: ps[lv]!.d.slice() }; blur(b, sg); const amp = v * sg * 2 ** lv * CELL * 2.5066; 
    if (i === 3) twice(b, field); if (i === 2) for (let q = 0; q < field.d.length; q++) field.d[q] = field.d[q]! * 30 + b.d[q]! * 14;
    for (let q = 0; q < b.d.length; q++) b.d[q]! *= amp; if (up) twice(up, b); up = b; }
  return { near: up!, field };
};
const LUT = new Float32Array(8193); for (let i = 0; i <= 8192; i++) { const x = (i / 8192) ** 2, v = x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055; LUT[i] = v * 255; }
const enc = (x: number) => LUT[(Math.sqrt(x < 0 ? 0 : x > 1 ? 1 : x) * 8192) | 0]!;
let NOISE: Float32Array | null = null;
const noise = () => { if (NOISE) return NOISE; NOISE = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = 52.9829189 * ((0.06711056 * x + 0.00583715 * y) % 1); NOISE[y * W + x] = v - Math.floor(v); } return NOISE; };

const canvases = new Map<string, HTMLCanvasElement>();
const scratch = (id: string, w: number, h: number) => { let c = canvases.get(id); if (!c) { c = document.createElement("canvas"); canvases.set(id, c); } if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext("2d", { willReadFrequently: true })!; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, w, h); return g; };
type Layer = { core: Float32Array; any: boolean; energy: Buf; side: "both" | "in" | "out"; inside?: Uint8ClampedArray; cover?: Uint8ClampedArray; near?: Buf };

/** Q is the size drawn: 1 full, 0.5 and 0.25 for drafts. Glow is the same in all. */
export const paint = (ctx: CanvasRenderingContext2D, film: Film, f: number, Q: 1 | 0.5 | 0.25, only?: string[]) => {
  const w = W * Q, h = H * Q, [cx, cy, z] = view(film, f), look = film.look, ground = lin3(look.ground), layers: Layer[] = [];
  const fresh = (side: Layer["side"]): Layer => { const l: Layer = { core: new Float32Array(w * h * 3), any: false, energy: buf(GW, GH), side }; layers.push(l); return l; };
  const mask = (l: Line) => { const g = scratch("mask", w, h), k = l.fixed ? 1 : z, ox = l.fixed ? 540 : cx, oy = l.fixed ? 960 : cy; g.fillStyle = "#fff"; g.beginPath(); for (const s of shapeAt(l, f).subs) { s.p.forEach((p, i) => { const X = (540 + (p[0] - ox) * k) * Q, Y = (960 + (p[1] - oy) * k) * Q; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.closePath(); } g.fill("evenodd"); const d = g.getImageData(0, 0, w, h).data, o = new Uint8ClampedArray(w * h); for (let i = 0; i < o.length; i++) o[i] = d[i * 4 + 3]!; return o; };
  let cur: Layer | null = null;
  for (const l of film.lines) {
    if (only && !only.includes(l.id)) continue; const v: Lit | null = shine(film, l, f); if (!v) continue;
    const side = l.side ?? "both"; if (!["both", "in", "out"].includes(side)) throw new Error(`line "${l.id}": side "${side}" does not exist. Use both, in or out`);
    if (!cur || side !== "both" || l.cover || cur.side !== "both") cur = fresh(side);
    if (side !== "both" || l.cover) { const m = mask(l); if (side !== "both") cur.inside = m; if (l.cover) cur.cover = m; }
    const k = l.fixed ? 1 : z, ox = l.fixed ? 540 : cx, oy = l.fixed ? 960 : cy, hw = ((l.width ?? look.width ?? 5) * Q) / 2, R = hw + 0.8, { core } = cur, e = cur.energy.d, gl = (l.glow ?? 1) * (look.glow ?? 1);
    for (let i = 1; i < v.n; i++) {
      if (v.start[i]) continue; const a = (i - 1) * 3, b = i * 3, r = (v.c[a]! + v.c[b]!) / 2, g = (v.c[a + 1]! + v.c[b + 1]!) / 2, u = (v.c[a + 2]! + v.c[b + 2]!) / 2; if (r + g + u < 0.0006) continue;
      const x0 = 540 + (v.x[i - 1]! - ox) * k, y0 = 960 + (v.y[i - 1]! - oy) * k, x1 = 540 + (v.x[i]! - ox) * k, y1 = 960 + (v.y[i]! - oy) * k, L = Math.hypot(x1 - x0, y1 - y0);
      if (x1 < -PAD || x1 > W + PAD || y1 < -PAD || y1 > H + PAD) continue;
      { const gx = ((x0 + x1) / 2 + PAD) / CELL - 0.5, gy = ((y0 + y1) / 2 + PAD) / CELL - 0.5, X = Math.floor(gx), Y = Math.floor(gy), tx = gx - X, ty = gy - Y, m = (L / (CELL * CELL)) * gl; for (let q = 0; q < 4; q++) { const px = X + (q & 1), py = Y + (q >> 1); if (px < 0 || py < 0 || px >= GW || py >= GH) continue; const s = m * (q & 1 ? tx : 1 - tx) * (q >> 1 ? ty : 1 - ty), j = (py * GW + px) * 3; for (let c = 0; c < 3; c++) e[j + c]! += ((v.g[a + c]! + v.g[b + c]!) / 2) * s; } }
      cur.any = true; const X0 = x0 * Q, Y0 = y0 * Q, dx = (x1 - x0) * Q, dy = (y1 - y0) * Q, LL = dx * dx + dy * dy || 1e-9, xa = Math.max(0, Math.floor(Math.min(X0, X0 + dx) - R)), xb = Math.min(w - 1, Math.ceil(Math.max(X0, X0 + dx) + R)), ya = Math.max(0, Math.floor(Math.min(Y0, Y0 + dy) - R)), yb = Math.min(h - 1, Math.ceil(Math.max(Y0, Y0 + dy) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const px = x + 0.5 - X0, py = y + 0.5 - Y0, t0 = (px * dx + py * dy) / LL, t = t0 < 0 ? 0 : t0 > 1 ? 1 : t0, d = Math.hypot(px - t * dx, py - t * dy), c = hw + 0.5 - d; if (c <= 0) continue; const al = (c > 1 ? 1 : c) * 1.9, j = (y * w + x) * 3; for (let q = 0; q < 3; q++) { const A = v.c[a + q]!, val = (A + (v.c[b + q]! - A) * t) * al; if (val > core[j + q]!) core[j + q] = val; } }
    }
  }
  const field = buf(Math.ceil(Math.ceil(GW / 2) / 2), Math.ceil(Math.ceil(GH / 2) / 2)); let lights = false;
  for (const l of layers) { if (!l.any) continue; lights = true; const g = glowOf(l.energy); l.near = g.near; for (let i = 0; i < field.d.length; i++) field.d[i]! += g.field.d[i]!; }
  const sum = new Float32Array(w * h * 3), live = layers.filter((l) => l.any || l.cover);
  for (const l of live) {
    if (l.cover) for (let i = 0; i < l.cover.length; i++) { const m = l.cover[i]!; if (m) { const k = 1 - m / 255; sum[i * 3]! *= k; sum[i * 3 + 1]! *= k; sum[i * 3 + 2]! *= k; } }
    if (!l.near) continue; const n = l.near.d, per = 1 / (Q * CELL);
    for (let y = 0; y < h; y++) { const gy = (y + 0.5) * per + PAD / CELL - 0.5, Y = gy | 0, ty = gy - Y; for (let x = 0; x < w; x++) { const gx = (x + 0.5) * per + PAD / CELL - 0.5, X = gx | 0, tx = gx - X, a = (Y * GW + X) * 3, b = a + GW * 3, i = (y * w + x) * 3; let k = 1; if (l.inside) { const m = l.inside[y * w + x]! / 255; k = l.side === "out" ? 1 - m : m; }
      for (let c = 0; c < 3; c++) { let g = (n[a + c]! * (1 - tx) + n[a + 3 + c]! * tx) * (1 - ty) + (n[b + c]! * (1 - tx) + n[b + 3 + c]! * tx) * ty; if (g > 0) { g = (g * g) / (g + 0.0012); sum[i + c]! += g * k; } sum[i + c]! += l.core[i + c]!; } } }
  }
  // type: solid letters, their own brightness and what falls on them
  const words = film.words.filter((q) => !only || only.includes(q.id)).map((q) => ({ q, lv: wordLevels(film, q, f) })).filter((q) => f >= (q.q.at ?? 0) && f < (q.q.out ?? film.frames) + (q.q.fadeOut ?? 7) && (q.q.lit !== "on" || q.lv.some((v) => v > 0)));
  for (const { q, lv } of words) {
    const s = setting(film, q), p = wordPlace(q, f), k = (q.fixed ? 1 : z) * p.s, X = (540 + (p.x - (q.fixed ? 540 : cx)) * (q.fixed ? 1 : z)) * Q, Y = (960 + (p.y - (q.fixed ? 960 : cy)) * (q.fixed ? 1 : z)) * Q, rot = (p.rot * Math.PI) / 180, ext = Math.max(...s.box.map(Math.abs)) * k * Q * 1.45 + 4;
    const straight = Math.abs(rot) < 1e-6, bx0 = Math.max(0, Math.floor(X + (straight ? s.box[0] * k * Q - 3 : -ext))), bx1 = Math.min(w, Math.ceil(X + (straight ? s.box[2] * k * Q + 3 : ext))), by0 = Math.max(0, Math.floor(Y + (straight ? s.box[1] * k * Q - 3 : -ext))), by1 = Math.min(h, Math.ceil(Y + (straight ? s.box[3] * k * Q + 3 : ext))); if (bx1 <= bx0 || by1 <= by0) continue;
    const g = scratch("type", w, h); g.setTransform(Q * k * Math.cos(rot), Q * k * Math.sin(rot), -Q * k * Math.sin(rot), Q * k * Math.cos(rot), X, Y);
    s.glyphs.forEach((c, i) => { const a = Math.round(lv[i]! * 255); g.fillStyle = `rgb(${a},${a},${a})`; g.fill(new Path2D(c.d)); });
    const bw = bx1 - bx0, d = g.getImageData(bx0, by0, bw, by1 - by0).data, col = lin3(q.color ?? look.type ?? "#F3ECE0"), L = lightOf(film), hot = [lin3(L.ember), lin3(L.tail), col], fade = f >= (q.out ?? 1e9) ? Math.max(0, 1 - (f - q.out!) / (q.fadeOut ?? 7)) : 1, per = 1 / (Q * CELL * 4);
    for (let y = by0; y < by1; y++) for (let x = bx0; x < bx1; x++) { const j = ((y - by0) * bw + x - bx0) * 4, al = (d[j + 3]! / 255) * fade; if (al <= 0) continue; const own = (d[j]! / 255) ** 1.9, i = (y * w + x) * 3, gx = (x + 0.5) * per + PAD / CELL / 4 - 0.5, gy = (y + 0.5) * per + PAD / CELL / 4 - 0.5, Xf = gx | 0, Yf = gy | 0, tx = gx - Xf, ty = gy - Yf, a = (Yf * field.w + Xf) * 3, b = a + field.w * 3;
      for (let c = 0; c < 3; c++) { const e = lights ? (field.d[a + c]! * (1 - tx) + field.d[a + 3 + c]! * tx) * (1 - ty) + (field.d[b + c]! * (1 - tx) + field.d[b + 3 + c]! * tx) * ty : 0, k = d[j]! / 255, tone = !q.warm ? col[c]! : k < 0.5 ? hot[0]![c]! + (hot[1]![c]! - hot[0]![c]!) * k * 2 : hot[1]![c]! + (col[c]! - hot[1]![c]!) * (k * 2 - 1), v = own * (1.9 + 1.2 * e) + Math.min(0.5, e * 0.55) * (q.lit === "on" ? own : 1); sum[i + c] = sum[i + c]! * (1 - al) + al * tone * v; } }
  }
  const img = ctx.createImageData(w, h), o = img.data, N = noise();
  for (let i = 0, j = 0, k = 0; k < w * h; k++, i += 3, j += 4) { const n = Q === 1 ? N[k]! : N[((k / w) | 0) * W + (k % w)]!; for (let c = 0; c < 3; c++) { const s = sum[i + c]!; const g = ground[c]!; o[j + c] = s <= 0 ? Math.round(enc(g)) : Math.floor(enc(g + (1 - g) * (1 - Math.exp(-s))) + n); } o[j + 3] = 255; }
  ctx.putImageData(img, 0, 0);
};
