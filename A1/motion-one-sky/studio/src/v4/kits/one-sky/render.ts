import { clamp, linear, mix } from "./ease";
import { blocked, boxOf, castersAt, Film, foldAt, H, horizonOf, inkOf, lensOf, lettersOf, Light, lightAt, openAt, place, shade, showOf, SOFT, Solid, solidsAt, stripsAt, tone, toScreen, W, Word, hull, edges } from "./film";
import { RGB, skyAt } from "./sky";
import { layout } from "./type";
import { curve, keyed } from "./ease";

const TN = 16384, ENC = (() => { const t = new Float32Array(TN + 2); for (let i = 0; i < t.length; i++) { const v = (i / TN) ** 2 * 1.1; t[i] = 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); } return t; })();
/** Still, fine noise without low frequencies: it hides the steps of eight bits and is never seen as dirt. */
const NOISE = (() => {
  const n = 256, a = new Float32Array(n * n), b = new Float32Array(n * n); let s = 98765;
  const r = () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return (s >>> 8) / 16777216; };
  for (let i = 0; i < a.length; i++) a[i] = r() + r() - 1;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let m = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) m += a[((y + j) & 255) * n + ((x + i) & 255)]!; b[y * n + x] = (a[y * n + x]! - m / 9) * 1.15; }
  return b;
})();
const STARS = [[212, 318], [903, 236], [548, 142], [128, 660], [964, 590], [742, 420], [356, 508], [655, 742], [90, 168], [1010, 860], [440, 300], [812, 120], [260, 880], [590, 560]] as const;

let px: Float32Array | null = null, pen: CanvasRenderingContext2D | null = null;
const ctx = () => { if (!pen) { const c = document.createElement("canvas"); c.width = W; c.height = H; pen = c.getContext("2d", { willReadFrequently: true })!; } return pen; };
type Mask = { x0: number; y0: number; w: number; h: number; a: Uint8ClampedArray };
/** Letters drawn to a mask of their own. */
const draw = (ls: { d: string; x: number; y: number; a: number; blur: number; dy: number }[], box: number[], pad: number): Mask | null => {
  const x0 = Math.max(0, Math.floor(box[0]! - pad)), y0 = Math.max(0, Math.floor(box[1]! - pad)), x1 = Math.min(W, Math.ceil(box[2]! + pad)), y1 = Math.min(H, Math.ceil(box[3]! + pad)), w = x1 - x0, h = y1 - y0;
  if (w <= 0 || h <= 0) return null;
  const c = ctx(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = "none"; c.globalAlpha = 1; c.clearRect(x0, y0, w, h); c.fillStyle = "#000";
  for (const g of ls) { if (g.a <= 0.002) continue; c.globalAlpha = g.a; c.filter = g.blur > 0.35 ? `blur(${g.blur.toFixed(2)}px)` : "none"; c.setTransform(1, 0, 0, 1, g.x, g.y + g.dy); c.fill(new Path2D(g.d)); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = "none"; c.globalAlpha = 1;
  const d = c.getImageData(x0, y0, w, h).data, a = new Uint8ClampedArray(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]!;
  return { x0, y0, w, h, a };
};
const wordMask = (film: Film, w: Word, f: number) => {
  const ls = lettersOf(film, w, f), q = ls.map((g) => ({ ...g, ...showOf(film, w, g, f, ls.length) }));
  if (!q.some((g) => g.a > 0.002)) return null;
  const b = boxOf(ls), dy = q.map((g) => g.dy), bl = Math.max(...q.map((g) => g.blur));
  return draw(q, [b[0], b[1] + Math.min(...dy), b[2], b[3] + Math.max(...dy)], 3 + bl * 3);
};
/** Sums over a mask: any box of it is four look ups. Used where type is seen in perspective or as a shadow. */
type Sum = { x0: number; y0: number; w: number; h: number; s: Float64Array };
const sums = new Map<string, Sum>();
const sumOf = (key: string, ls: { d: string; x: number; y: number }[], box: number[]): Sum => {
  const hit = sums.get(key); if (hit) return hit;
  const x0 = Math.floor(box[0]!) - 2, y0 = Math.floor(box[1]!) - 2, w = Math.ceil(box[2]!) - x0 + 2, h = Math.ceil(box[3]!) - y0 + 2, c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true })!; for (const l of ls) { g.setTransform(1, 0, 0, 1, l.x - x0, l.y - y0); g.fill(new Path2D(l.d)); }
  const d = g.getImageData(0, 0, w, h).data, s = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let r = 0; for (let x = 0; x < w; x++) { r += d[(y * w + x) * 4 + 3]! / 255; s[(y + 1) * (w + 1) + x + 1] = s[y * (w + 1) + x + 1]! + r; } }
  const v = { x0, y0, w, h, s }; if (sums.size > 60) sums.clear(); sums.set(key, v); return v;
};
const corner = (m: Sum, x: number, y: number) => { const a = x <= 0 ? 0 : x >= m.w ? m.w : x, b = y <= 0 ? 0 : y >= m.h ? m.h : y, i = Math.min(m.w - 1, a | 0), j = Math.min(m.h - 1, b | 0), u = a - i, v = b - j, k = j * (m.w + 1) + i, s = m.s; return (s[k]! * (1 - u) + s[k + 1]! * u) * (1 - v) + (s[k + m.w + 1]! * (1 - u) + s[k + m.w + 2]! * u) * v; };
const mean = (m: Sum, x: number, y: number, rx: number, ry: number) => { const X = x - m.x0, Y = y - m.y0, a = X - rx, b = X + rx, c = Y - ry, d = Y + ry; if (b <= 0 || a >= m.w || d <= 0 || c >= m.h) return 0; return (corner(m, b, d) - corner(m, a, d) - corner(m, b, c) + corner(m, a, c)) / (4 * rx * ry); };
/** Painted letters are longer than upright ones, as on a road, so that they can be read from a low eye. */
export const STRETCH = 3.6;

const hillY = (line: [number, number][], x: number) => { if (x <= line[0]![0]) return line[0]![1]; for (let i = 1; i < line.length; i++) { const a = line[i - 1]!, b = line[i]!; if (x <= b[0]) { const s = (k: number) => { const p = line[Math.max(0, k - 1)]!, q = line[Math.min(line.length - 1, k + 1)]!; return (q[1] - p[1]) / Math.max(1, q[0] - p[0]); }, h = b[0] - a[0], t = (x - a[0]) / h; return a[1] * (1 + 2 * t) * (1 - t) ** 2 + h * s(i - 1) * t * (1 - t) ** 2 + b[1] * t * t * (3 - 2 * t) + h * s(i) * t * t * (t - 1); } } return line[line.length - 1]![1]; };

const strip = (film: Film, f: number, l: Light, X0: number, X1: number, count: number, masks: { w: Word; m: Mask }[], solids: Solid[], B: Float32Array) => {
  const yh = horizonOf(film), lens = lensOf(film), wide = X1 - X0;
  // ---- sky
  const row = new Float32Array(yh * 3); for (let y = 0; y < yh; y++) { const c = skyAt(l.row, (yh - 0.5 - y) / yh); row[y * 3] = c[0]; row[y * 3 + 1] = c[1]; row[y * 3 + 2] = c[2]; }
  const g = l.glow, gs = 8, gw = Math.ceil(wide / gs) + 2, line = new Float32Array(gw * 2);
  const glow = (x: number, y: number) => { const dx = (x - g.x) / g.wide, dy = y - g.y, d = Math.sqrt(dx * dx + dy * dy + 900); return g.a * (0.2 * Math.exp(-d / 110) + 0.17 * Math.exp(-d / 400)); };
  const near = (y: number, k: number) => { for (let i = 0; i < gw; i++) line[k * gw + i] = glow(X0 + i * gs, y); };
  for (let y = 0; y < yh; y++) {
    const j = y % gs; if (j === 0) { near(y, 0); near(y + gs, 1); }
    const v = j / gs, r0 = row[y * 3]!, r1 = row[y * 3 + 1]!, r2 = row[y * 3 + 2]!;
    for (let x = X0, o = (y * W + X0) * 3; x < X1; x++, o += 3) {
      const q = (x - X0) / gs, i = q | 0, u = q - i, e = (line[i]! * (1 - u) + line[i + 1]! * u) * (1 - v) + (line[gw + i]! * (1 - u) + line[gw + i + 1]! * u) * v;
      B[o] = r0 + e * l.rgb[0]; B[o + 1] = r1 + e * l.rgb[1]; B[o + 2] = r2 + e * l.rgb[2];
    }
  }
  const over = (o: number, c: RGB, a: number) => { B[o] = B[o]! + (c[0] - B[o]!) * a; B[o + 1] = B[o + 1]! + (c[1] - B[o + 1]!) * a; B[o + 2] = B[o + 2]! + (c[2] - B[o + 2]!) * a; };
  const dot = (cx: number, cy: number, r: number, c: RGB, a: number) => { for (let y = Math.max(0, Math.floor(cy - r - 1)); y < Math.min(yh, cy + r + 2); y++) for (let x = Math.max(X0, Math.floor(cx - r - 1)); x < Math.min(X1, cx + r + 2); x++) { const k = clamp(r + 0.5 - Math.hypot(x + 0.5 - cx, y + 0.5 - cy)); if (k > 0) over((y * W + x) * 3, c, k * a); } };
  if (l.star > 0.01 && film.look.stars) STARS.slice(0, film.look.stars).forEach(([x, y], i) => dot(x, y, 1.7 + (i % 3) * 0.5, [0.8, 0.84, 0.9], l.star * (0.55 + (i % 4) * 0.13)));
  if (l.disc && l.disc.a > 0.002) dot(l.disc.x, l.disc.y, l.disc.r, l.disc.rgb, l.disc.a);
  // ---- words of the sky
  const type = (w: Word, m: Mask, c: RGB, y1 = H) => { for (let y = m.y0; y < Math.min(y1, m.y0 + m.h); y++) for (let x = Math.max(X0, m.x0), i = (y - m.y0) * m.w + x - m.x0; x < Math.min(X1, m.x0 + m.w); x++, i++) if (m.a[i]) over((y * W + x) * 3, c, m.a[i]! / 255); };
  for (const q of masks) if (!q.w.stand && !q.w.lie && !q.w.front) type(q.w, q.m, inkOf(film, q.w, l, count), yh);
  // ---- hills
  const air = skyAt(l.row, 0.03);
  for (const q of film.look.hills ?? []) {
    const far = q.far ?? 0.6, c = shade(l, l.ground.map((v) => v * 0.8) as RGB, [0, 0.55, -0.83], 1).map((v, i) => tone(mix(v * 0.9, air[i]!, far * 0.75))) as RGB;
    for (let x = X0; x < X1; x++) { const top = yh - hillY(q.line, x); for (let y = Math.max(0, Math.floor(top)); y < yh; y++) over((y * W + x) * 3, c, clamp(y + 1 - top)); }
  }
  // ---- ground, with the shadows of the forms and of standing words
  const cs = castersAt(l, solids), up: RGB = [0, 1, 0], lit = shade(l, l.ground, up, 1).map(tone) as RGB, dim = shade(l, l.ground, up, 0).map(tone) as RGB;
  const upright = masks.filter((q) => q.w.stand).map((q) => { const ls = lettersOf(film, q.w, f), p = place(film, 540, ls[0]!.y), a = Math.max(...ls.map((v) => showOf(film, q.w, v, f, ls.length).a)); return { s: sumOf("s" + q.w.id + JSON.stringify(boxOf(ls)) + q.w.text, ls, boxOf(ls)), z: p[2], a, foot: ls[0]!.y, dy: showOf(film, q.w, ls[0]!, f, ls.length).dy }; });
  const flat = masks.filter((q) => q.w.lie).map((q) => { const ls = lettersOf(film, q.w, f), y = ls[0]!.y, a = Math.max(...ls.map((v) => showOf(film, q.w, v, f, ls.length).a)); return { w: q.w, s: sumOf("l" + q.w.id + JSON.stringify(boxOf(ls)) + q.w.text, ls, boxOf(ls)), y, z: place(film, 540, y)[2], u: y - yh, a }; });
  for (let y = yh; y < H; y++) {
    const z = lens / (y + 0.5 - yh), p = z / lens, fog = 0.5 * Math.exp(-(y - yh) / 90) * (1 + l.haze), far = p * Math.max(1, Math.min(6, z * 0.5)) * 0.7;
    const near0 = l.on > 0.002 ? cs : [];
    for (let x = X0, o = (y * W + X0) * 3; x < X1; x++, o += 3) {
      const gx = (x + 0.5 - W / 2) * p; let s = 0;
      for (const c of near0) { const q = blocked(c, l, gx, 0, z, far); if (q > s) s = q; }
      if (l.on > 0.002) for (const q of upright) { const t = (q.z - z) / l.dir[2]; if (t <= 0) continue; const hx = W / 2 + (lens * (gx + l.dir[0] * t)) / q.z, hy = yh + (lens * (1 - l.dir[1] * t)) / q.z, r = Math.max(0.6, (t * SOFT * lens) / q.z); const v = hy > q.foot ? 0 : mean(q.s, hx, hy - q.dy, r, r) * q.a; if (v > s) s = v; }
      const k = 1 - s; let c0 = dim[0] + (lit[0] - dim[0]) * k, c1 = dim[1] + (lit[1] - dim[1]) * k, c2 = dim[2] + (lit[2] - dim[2]) * k;
      for (const q of flat) {
        const v0 = q.y - ((z - q.z) * q.u) / STRETCH, hx = W / 2 + gx * q.u, r = Math.max(0.6, (p * q.u) / 2); let a = mean(q.s, hx, v0, r, Math.max(0.6, (z * p * q.u) / 2 / STRETCH)) * q.a;
        if (a <= 0) continue; if (q.w.only) a *= q.w.only === "shade" ? s * clamp(l.on * 2) : k * clamp(l.on * 2);
        const ink = q.w.tone && !["auto", "dark", "light"].includes(q.w.tone) ? linear(q.w.tone) : q.w.tone === "light" || q.w.only === "shade" ? l.pale : l.ink; c0 += (ink[0] * (q.w.only === "shade" ? 1 : 0.3 + 0.7 * c0 / lit[0]) - c0) * a; c1 += (ink[1] - c1) * a; c2 += (ink[2] - c2) * a;
      }
      B[o] = c0 + (air[0] - c0) * fog; B[o + 1] = c1 + (air[1] - c1) * fog; B[o + 2] = c2 + (air[2] - c2) * fog;
    }
  }
  // ---- forms and standing words, the far ones first
  const list: { z: number; go: () => void }[] = solids.map((s) => ({ z: s.z, go: () => solid(film, f, l, s, solids, cs, upright, X0, X1, B, over) }));
  for (const q of masks) if (q.w.stand) { const z = place(film, 540, lettersOf(film, q.w, f)[0]!.y)[2], c = q.w.tone && !["auto", "dark", "light"].includes(q.w.tone) ? linear(q.w.tone) : q.w.tone === "light" ? l.pale : shade(l, linear(film.look.forms ?? "#8E857B").map((v) => v * 0.42) as RGB, [0, 0, -1], 1).map(tone) as RGB; list.push({ z, go: () => type(q.w, q.m, c, q.w.how === "rise" || q.w.outHow === "set" ? Math.round(Math.max(...lettersOf(film, q.w, f).map((v) => v.y))) + 2 : H) }); }
  list.sort((a, b) => b.z - a.z).forEach((q) => q.go());
};

const solid = (film: Film, f: number, l: Light, s: Solid, all: Solid[], cs: ReturnType<typeof castersAt>, upright: { s: Sum; z: number; a: number; foot: number; dy: number }[], X0: number, X1: number, B: Float32Array, over: (o: number, c: RGB, a: number) => void) => {
  const yh = horizonOf(film), lens = lensOf(film), q = s.form, v = s.v.map((p) => toScreen(film, p)), base = linear(q.tone ?? film.look.forms ?? "#8E857B");
  const open = openAt(film, l, s, cs), out = edges(hull(v)), x0 = Math.max(X0, Math.floor(Math.min(...v.map((p) => p[0]))) - 1), x1 = Math.min(X1, Math.ceil(Math.max(...v.map((p) => p[0]))) + 1), y0 = Math.max(0, Math.floor(Math.min(...v.map((p) => p[1]))) - 1), y1 = Math.min(H, Math.ceil(Math.max(...v.map((p) => p[1]))) + 1);
  const faces = s.faces.filter((g) => { const p = s.v[g.i[0]!]!; return g.n[0] * p[0] + g.n[1] * (p[1] - 1) + g.n[2] * p[2] < 0; }).map((g) => {
    const p = s.v[g.i[0]!]!, d = g.n[0] * l.dir[0] + g.n[1] * l.dir[1] + g.n[2] * l.dir[2];
    return { g, e: edges(hull(g.i.map((i) => v[i]!))), k: g.n[0] * p[0] + g.n[1] * (p[1] - 1) + g.n[2] * p[2], lit: shade(l, base, g.n, 1, open).map(tone) as RGB, dim: shade(l, base, g.n, 0, open).map(tone) as RGB, sun: d > 0 && l.on > 0.002 };
  });
  const others = cs.filter((c, i) => all[i] !== s), fade = l.on < 0.002 ? [] : others, keep = q.keep ? keyed(f, [{ at: -1e9, v: 0 }, ...q.keep]).v : 0, warm = linear(q.glow ?? "#FFC978"), pr = q.print;
  const show = pr ? clamp((f - (pr.at ?? -99)) / 12) * (f < (pr.out ?? 1e9) ? 1 : 0) : 0;
  let text: Sum | null = null, ux = 0; if (pr && show > 0) { const t = layout(pr.text, { size: pr.size, wght: pr.wght ?? 600, track: -0.015, font: pr.font ?? film.look.font }); ux = (t.x0 + t.x1) / 2; text = sumOf("p" + q.id + pr.text + pr.size, t.glyphs.map((g) => ({ d: g.d, x: g.x, y: 0 })), [t.x0, t.top, t.x1, t.bottom]); }
  const unit = lens / s.z;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const X = x + 0.5, Y = y + 0.5; let a = 1; for (const e of out) { const d = e[0]! * X + e[1]! * Y + e[2]! + 0.5; if (d < a) { a = d; if (a <= 0) break; } } if (a <= 0) continue;
    let r = 0, g = 0, b = 0, sum = 0;
    for (const q1 of faces) {
      let c = 1; for (const e of q1.e) { const d = e[0]! * X + e[1]! * Y + e[2]! + 0.5; if (d < c) { c = d; if (c <= 0) break; } } if (c <= 0) continue;
      const rx = (X - W / 2) / lens, ry = -(Y - yh) / lens, n = q1.g.n, k = q1.k / (n[0] * rx + n[1] * ry + n[2]), px = rx * k, py = 1 + ry * k, pz = k; let sh = 0;
      if (q1.sun) {
        for (const o of fade) { if ((o.c[0] - px) * l.dir[0] + (o.c[2] - pz) * l.dir[2] <= 0) continue; const t = blocked(o, l, px, py, pz, pz / lens); if (t > sh) sh = t; }
        for (const o of upright) { const t = (o.z - pz) / l.dir[2]; if (t <= 0) continue; const e = mean(o.s, W / 2 + (lens * (px + l.dir[0] * t)) / o.z, yh + (lens * (1 - py - l.dir[1] * t)) / o.z - o.dy, 1, 1) * o.a; if (e > sh) sh = e; }
      }
      let c0 = q1.lit[0] + (q1.dim[0] - q1.lit[0]) * sh, c1 = q1.lit[1] + (q1.dim[1] - q1.lit[1]) * sh, c2 = q1.lit[2] + (q1.dim[2] - q1.lit[2]) * sh;
      if (q1.g.front) {
        const u = ((px - s.o[0]) * s.ux[0] + (pz - s.o[2]) * s.ux[2]) / s.w, w = (s.o[1] - py) / s.h, soft = pz / lens;
        if (keep > 0) { const e = clamp((w - (1 - keep)) * s.h / soft + 0.5); c0 += (warm[0] - c0) * e; c1 += (warm[1] - c1) * e; c2 += (warm[2] - c2) * e; }
        for (const p of q.lights ?? []) { if (f < p.on || (p.off !== undefined && f > p.off + 20)) continue; const on = curve("soft", f, p.on, p.len ?? 14) * (p.off === undefined ? 1 : 1 - curve("soft", f, p.off, 10)); const e = clamp((u - p.x) * s.w / soft + 0.5) * clamp((p.x + p.w - u) * s.w / soft + 0.5) * clamp((w - p.y) * s.h / soft + 0.5) * clamp((p.y + p.h - w) * s.h / soft + 0.5) * on; if (e > 0) { c0 += (warm[0] - c0) * e; c1 += (warm[1] - c1) * e; c2 += (warm[2] - c2) * e; } }
        if (text && pr) { const e = mean(text, (u - (pr.x ?? 0.5)) * s.w * unit + ux, (w - (pr.y ?? 0.5)) * s.h * unit, 0.6, 0.6) * show, k1 = (c0 + c1 + c2) / 3, t = pr.tone ? linear(pr.tone) : k1 > 0.2 ? l.ink : l.pale; c0 += (t[0] - c0) * e; c1 += (t[1] - c1) * e; c2 += (t[2] - c2) * e; }
      }
      r += c0 * c; g += c1 * c; b += c2 * c; sum += c;
    }
    if (sum > 0) over((y * W + x) * 3, [r / sum, g / sum, b / sum], a);
  }
};

/** Draw one frame. */
export const paint = (film: Film, f: number, to: CanvasRenderingContext2D) => {
  px ??= new Float32Array(W * H * 3); const B = px;
  const masks = (film.words ?? []).filter((w) => f >= Math.min(w.at, ...(w.beats ?? [])) && (w.out === undefined || f < w.out)).flatMap((w) => { const m = wordMask(film, w, f); return m ? [{ w, m }] : []; }), solids = solidsAt(film, f), strips = stripsAt(film, f);
  for (const s of strips) strip(film, f, lightAt(film, f, s.h), s.x0, s.x1, strips.length, masks, solids, B);
  const img = to.createImageData(W, H), D = img.data, fold = foldAt(film, f), pale = lightAt(film, f).pale;
  const cut = new Uint8Array(W); for (const s of strips) for (let i = 0; i < s.gap; i++) cut[Math.min(W - 1, s.x0 - (s.gap >> 1) + i)] = 1;
  const front = masks.filter((q) => q.w.front);
  const l0 = front.length ? lightAt(film, f) : null;
  for (let y = 0; y < H; y++) {
    let cover = 1, src = y, t = 0;
    if (fold) { cover = clamp(y + 1 - fold.y0) * clamp(fold.y1 - y); const q = clamp(((y + 0.5 - fold.y0) / (fold.y1 - fold.y0)) * fold.bottom - 0.5, 0, H - 1.001); src = q | 0; t = q - src; }
    for (let x = 0, o = y * W * 3, i = y * W * 4; x < W; x++, o += 3, i += 4) {
      let c0: number, c1: number, c2: number;
      if (fold) {
        const a = cover * clamp(x + 1 - fold.x0) * clamp(fold.x1 - x), p = (src * W + x) * 3, n = p + W * 3, e = fold.ground;
        c0 = e[0]; c1 = e[1]; c2 = e[2]; if (a > 0) { c0 += (B[p]! * (1 - t) + B[n]! * t - c0) * a; c1 += (B[p + 1]! * (1 - t) + B[n + 1]! * t - c1) * a; c2 += (B[p + 2]! * (1 - t) + B[n + 2]! * t - c2) * a; }
      } else { c0 = B[o]!; c1 = B[o + 1]!; c2 = B[o + 2]!; }
      if (cut[x]) { c0 = pale[0]; c1 = pale[1]; c2 = pale[2]; }
      for (const q of front) { const m = q.m, X = x - m.x0, Y = y - m.y0; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h) continue; const a = m.a[Y * m.w + X]! / 255; if (a > 0) { const k = inkOf(film, q.w, l0!, 1); c0 += (k[0] - c0) * a; c1 += (k[1] - c1) * a; c2 += (k[2] - c2) * a; } }
      const n = NOISE[(y & 255) * 256 + (x & 255)]!, enc = (v: number) => { const q = Math.sqrt(v <= 0 ? 0 : v >= 1 ? 1 : v) * (TN / 1.0488088482), k = q | 0; return ENC[k]! + (ENC[k + 1]! - ENC[k]!) * (q - k); };
      D[i] = enc(c0) + n; D[i + 1] = enc(c1) + n; D[i + 2] = enc(c2) + n; D[i + 3] = 255;
    }
  }
  to.putImageData(img, 0, 0);
};
