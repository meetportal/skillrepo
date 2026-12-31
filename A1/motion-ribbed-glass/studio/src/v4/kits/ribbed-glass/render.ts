import { clamp, linear } from "./ease";
import { facetAt, Film, Form, formAt, lensesAt, linesOf, panesAt, roomAt, sightOf, slipOf, Word, wordAt } from "./film";
import { hit, opticOf } from "./optics";
import { ribSpeed } from "./speed";

const W = 1080, H = 1920, N = W * H, f32 = () => new Float32Array(N);
let B: Record<"bx" | "by" | "dx" | "dy" | "gx" | "gy" | "ex" | "ey" | "u" | "mul" | "add" | "r" | "g" | "b", Float32Array> & { rib: Int16Array } | null = null;
let still = "";
/** 1 the full picture, 2 every second pixel each way: drafts at half size take a quarter of the time. */
let S = 1, BW = W, BH = H, BN = N;
let acc: Float32Array | null = null, off: HTMLCanvasElement | null = null;
const LUT = (() => { const t = new Float32Array(4097); for (let i = 0; i <= 4096; i++) { const v = i / 4096; t[i] = 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); } return t; })();
const NOISE = (() => { const t = new Float32Array(N); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const v = 52.9829189 * ((0.06711056 * x + 0.00583715 * y) % 1); t[i] = v - Math.floor(v); } return t; })();
const smooth = (t: number) => t * t * (3 - 2 * t);

type Layer = { far: number; rgb: [number, number, number]; a: number; box: [number, number, number, number]; slip: Float32Array | null; facet: { a: number; b: number } | null; at: (x: number, y: number) => number; sharp?: (x: number, y: number) => number; reach: number; sight?: ReturnType<typeof sightOf> };
const slipTable = (s: Form["slip"], f: number) => { if (!s?.length) return null; const t = new Float32Array(121); for (let n = -60; n <= 60; n++) t[n + 60] = slipOf(s, n, f); return t; };

/** Distance to the edge of a form, negative inside. */
const formLayer = (q: Form, f: number): Layer | null => {
  if (f < (q.in ?? 0) || f >= (q.out ?? Infinity)) return null;
  const k = formAt(q, f); if (k.a < 0.003) return null;
  const c = Math.cos((k.rot * Math.PI) / 180), s = Math.sin((k.rot * Math.PI) / 180), soft = Math.max(1.2, k.soft), hw = k.w / 2, hh = k.h / 2, rr = q.kind === "bar" ? 0 : Math.min(q.round ?? 0, hw, hh), line = (q.line ?? 40) / 2;
  const round = q.kind === "disc" || q.kind === "ring", R = round ? k.r + (q.kind === "ring" ? line : 0) : Math.hypot(hw, hh);
  const at = round
    ? (x: number, y: number) => { let d = Math.hypot(x - k.x, y - k.y) - k.r; if (q.kind === "ring") d = Math.abs(d) - line; const t = 0.5 - d / soft; return t <= 0 ? 0 : t >= 1 ? 1 : smooth(t); }
    : (x: number, y: number) => { const X = x - k.x, Y = y - k.y, ax = Math.abs(X * c + Y * s) - hw + rr, ay = Math.abs(-X * s + Y * c) - hh + rr, d = Math.hypot(Math.max(ax, 0), Math.max(ay, 0)) + Math.min(Math.max(ax, ay), 0) - rr, t = 0.5 - d / soft; return t <= 0 ? 0 : t >= 1 ? 1 : smooth(t); };
  const win = q.within, wr = win ? win.r + ((win.to ?? win.r) - win.r) * Math.pow(clamp((f - (win.at ?? 0)) / (win.len ?? 20)), 2) : 0;
  const seen = win ? (x: number, y: number) => { const v = at(x, y); return v > 0 ? v * clamp(0.5 - (Math.hypot(x - win.x, y - win.y) - wr) / 1.4) : 0; } : at;
  const m = R + soft; return { far: k.far, rgb: linear(k.color), a: k.a, box: [k.x - m, k.y - m, k.x + m, k.y + m], slip: slipTable(q.slip, f), facet: facetAt(q.facet, f), at: seen, reach: soft };
};
const drawWord = (film: Film, w: Word, q: ReturnType<typeof wordAt>, ctx: CanvasRenderingContext2D, z = 1) => {
  const p = q.pane; let sx = 1; if (p && p.open > 0.05) sx = Math.cos((p.open * Math.PI) / 180);
  for (const o of linesOf(film, w)) for (const g of o.l.glyphs) { ctx.setTransform((q.s * sx) / z, 0, 0, q.s / z, (q.x + q.s * sx * (o.x + g.x)) / z, (q.y + q.s * o.y) / z); ctx.fill(new Path2D(g.d)); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
};
const wordLayer = (film: Film, w: Word, f: number): Layer | null => {
  if (w.on || w.front) return null;
  const q = wordAt(film, w, f); if (!q.shown || q.a < 0.003) return null;
  if (!off) { off = document.createElement("canvas"); off.width = W; off.height = H; }
  const ctx = off.getContext("2d", { willReadFrequently: true })!, ls = linesOf(film, w), blur = q.far > 14 ? Math.round((q.far - 14) * 0.045 * 4) / 4 : 0, pad = 4 + blur * 3;
  const x0 = Math.max(0, Math.floor(q.x + q.s * Math.min(...ls.map((o) => o.x + o.l.x0)) - pad)), x1 = Math.min(W, Math.ceil(q.x + q.s * Math.max(...ls.map((o) => o.x + o.l.x1)) + pad));
  const y0 = Math.max(0, Math.floor(q.y + q.s * Math.min(...ls.map((o) => o.y + o.l.top)) - pad)), y1 = Math.min(H, Math.ceil(q.y + q.s * Math.max(...ls.map((o) => o.y + o.l.bottom)) + pad));
  const w0 = x1 - x0, h0 = y1 - y0; if (w0 < 2 || h0 < 2) return null;
  const mask = (soft: number) => {
    ctx.clearRect(x0, y0, w0, h0); ctx.fillStyle = "#000"; ctx.filter = soft ? `blur(${soft}px)` : "none"; drawWord(film, w, q, ctx); ctx.filter = "none";
    const d = ctx.getImageData(x0, y0, w0, h0).data, m = new Float32Array(w0 * h0); for (let i = 0; i < m.length; i++) m[i] = d[4 * i + 3]! / 255; return m; };
  // Only the glass makes a far word soft: beside the pane and in the lens it is sharp.
  const m = mask(blur), clear = blur ? mask(0) : m;
  const read = (m: Float32Array) => { const get = (x: number, y: number) => (x < 0 || y < 0 || x >= w0 || y >= h0 ? 0 : m[y * w0 + x]!);
    return (x: number, y: number) => { x -= x0; y -= y0; if (x < -1 || y < -1 || x > w0 || y > h0) return 0; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    if (u < 1e-3 && v < 1e-3) return get(i, j); return (get(i, j) * (1 - u) + get(i + 1, j) * u) * (1 - v) + (get(i, j + 1) * (1 - u) + get(i + 1, j + 1) * u) * v; }; };
  const at = read(m), sharp = blur ? read(clear) : at;
  return { far: q.far, rgb: linear(q.color), a: q.a, box: [x0, y0, x1, y1], slip: slipTable(w.slip, f), facet: facetAt(w.facet, f), at, sharp, reach: 1, sight: sightOf(film, w, f) };
};

const scene = (film: Film, f: number) => {
  B ??= { bx: f32(), by: f32(), dx: f32(), dy: f32(), gx: f32(), gy: f32(), ex: f32(), ey: f32(), u: f32(), mul: f32(), add: f32(), r: f32(), g: f32(), b: f32(), rib: new Int16Array(N) };
  const q = B, panes = panesAt(film, f), lenses = lensesAt(film, f), at = opticOf(panes, lenses), h = hit(), ground = linear(roomAt(film, f).ground), any = panes.length + lenses.length > 0;
  q.r.fill(ground[0]); q.g.fill(ground[1]); q.b.fill(ground[2]);
  // glass that stands still is worked out once
  const key = JSON.stringify([S, panes, lenses]);
  if (key !== still) {
  still = key;
  // Upright ribs look the same in every row in which nothing begins or ends: such rows are copied.
  const upright = panes.every((p) => p.angle === 0 && p.open <= 0.05), all = [q.bx, q.dx, q.dy, q.gx, q.gy, q.ex, q.ey, q.u, q.mul, q.add, q.rib];
  const same = (y: number) => upright && panes.every((p) => { const d = y - p.y; return Math.abs(d - 10) < p.h / 2 - 1 && Math.abs(d) < p.h / 2 - 1 || Math.abs(d) > p.h / 2 + 105; }) && lenses.every((l) => Math.abs(y - l.y) > l.r + 1);
  let model = -1, sort = "";
  for (let j = 0, i = 0; j < BH; j++) {
    const y = j * S + (S - 1) / 2, eq = same(y), kind = eq ? panes.map((p) => +(Math.abs(y - p.y) < p.h / 2)).join("") : "";
    if (eq && model >= 0 && kind === sort) { for (const t of all) t.copyWithin(i, model, model + BW); q.by.fill(y, i, i + BW); i += BW; continue; }
    if (eq) { model = i; sort = kind; }
    for (let k = 0; k < BW; k++, i++) {
      const x = k * S + (S - 1) / 2;
      if (any) at(x, y, h); else { h.bx = x; h.by = y; h.rib = -9999; h.dx = h.dy = h.gx = h.gy = h.ex = h.ey = h.u = h.add = 0; h.mul = 1; }
      q.bx[i] = h.bx; q.by[i] = h.by; q.dx[i] = h.dx; q.dy[i] = h.dy; q.gx[i] = h.gx; q.gy[i] = h.gy; q.ex[i] = h.ex; q.ey[i] = h.ey; q.u[i] = h.u; q.rib[i] = h.rib; q.mul[i] = h.mul; q.add[i] = h.add;
    }
  }
  }
  const lay = (L: Layer | null, flat = false) => {
    if (!L) return;
    const far = L.far; let sl = 0, sh = 0; if (L.slip) for (const v of L.slip) { sl = Math.min(sl, v); sh = Math.max(sh, v); }
    // the lens and an open pane may show things from further away
    const m = any && !flat ? Math.abs(far) * 2.1 + 6 + Math.max(0, ...lenses.map((l) => l.r)) + Math.max(0, ...panes.map((p) => (p.open > 0.05 ? p.w * 0.2 : 0))) : 3;
    const X0 = Math.max(0, Math.floor(L.box[0] - m)), X1 = Math.min(W, Math.ceil(L.box[2] + m)), Y0 = Math.max(0, Math.floor(L.box[1] - m + Math.min(sl, 0) - Math.max(Math.abs(sl), sh) * 0)), Y1 = Math.min(H, Math.ceil(L.box[3] + m + sh));
    const turned = L.slip && panes.some((p) => Math.abs(p.angle) > 1), [r, g, b] = L.rgb;
    const half = (S - 1) / 2;
    for (let j = Math.floor(Y0 / S); j < Math.ceil(Y1 / S); j++) for (let l = Math.floor(X0 / S), i = j * BW + l; l < Math.ceil(X1 / S); l++, i++) {
      const x = l * S + half, y = j * S + half;
      let sx = x, sy = y, a = 0;
      if (flat) a = L.at(x, y);
      else {
        const rib = q.rib[i]!; sx = q.bx[i]! + q.dx[i]! * far; sy = q.by[i]! + q.dy[i]! * far;
        if (L.slip && rib > -9999) { const s = L.slip[clamp(rib + 60, 0, 120)]!; if (turned) sx -= s; else sy -= s; }
        const gx = q.gx[i]! + q.ex[i]! * far, gy = q.gy[i]! + q.ey[i]! * far, foot = Math.max(Math.abs(gx), Math.abs(gy)), n = foot <= 1.15 || foot < L.reach * 0.5 ? 1 : Math.min(9, Math.ceil(foot * 1.25));
        const look = L.sharp && rib === -9999 ? L.sharp : L.at;
        if (n === 1) a = look(sx, sy); else { for (let k = 0; k < n; k++) { const o = (k + 0.5) / n - 0.5; a += look(sx + gx * o, sy + gy * o); } a /= n; }
        if (L.facet && a > 0) { const u = rib > -9999 ? q.u[i]! : L.facet.b - L.facet.a > 1 ? 0 : 9, e = 0.05; a *= rib > -9999 ? clamp((u - L.facet.a) / e + (L.facet.a <= -1 ? 1 : 0.5)) * clamp((L.facet.b - u) / e + (L.facet.b >= 1 ? 1 : 0.5)) : u === 9 ? 0 : 1; }
      }
      if (L.sight && a > 0) a *= L.sight(x, y, sx);
      if (a <= 0.0005) continue;
      a *= L.a; q.r[i] = q.r[i]! + (r - q.r[i]!) * a; q.g[i] = q.g[i]! + (g - q.g[i]!) * a; q.b[i] = q.b[i]! + (b - q.b[i]!) * a;
    }
  };
  film.forms?.forEach((k) => { if (!k.front) lay(formLayer(k, f)); });
  film.words.forEach((w) => lay(wordLayer(film, w, f)));
  for (let i = 0; i < BN; i++) { const m = q.mul[i]!, a = q.add[i]!; if (m === 1 && a === 0) continue; q.r[i] = q.r[i]! * m + a * (1.02 - q.r[i]!); q.g[i] = q.g[i]! * m + a * (1.02 - q.g[i]!); q.b[i] = q.b[i]! * m + a * (1.02 - q.b[i]!); }
  // Colour of the sheets. Where panes overlap only the one on top counts, like its ribs.
  if (panes.some((p) => p.stain > 0)) {
    const seen = panes.map((p) => ({ p, c: linear(p.tint), only: opticOf([p], []) })).reverse(), t = hit();
    for (let i = 0; i < BN; i++) { if (q.rib[i] === -9999) continue; const x = (i % BW) * S, y = Math.floor(i / BW) * S;
      for (const { p, c, only } of seen) { t.on = false; only(x, y, t); if (!t.on) continue; q.r[i]! *= 1 + (c[0] - 1) * p.stain; q.g[i]! *= 1 + (c[1] - 1) * p.stain; q.b[i]! *= 1 + (c[2] - 1) * p.stain; break; } }
  }
  film.forms?.forEach((k) => { if (k.front) lay(formLayer(k, f), true); });
};
/** `step` 2 paints every second pixel on a canvas of half the size. */
export const paint = (film: Film, f: number, ctx: CanvasRenderingContext2D, step = 1) => {
  S = step; BW = W / S; BH = H / S; BN = BW * BH;
  // Many fine moments for the final: few would stand beside each other as ghosts. Very fast ribs are open for longer, so that they melt instead of flickering.
  const v = ribSpeed(film, f), n = v > 0.12 ? Math.min(S > 1 ? 4 : 16, 4 + Math.ceil(v * 16)) : 1, open = v > 0.45 ? 0.8 + Math.min(1, (v - 0.45) * 2) : 0.8;
  let R: Float32Array, G: Float32Array, C: Float32Array;
  if (n === 1) { scene(film, f); R = B!.r; G = B!.g; C = B!.b; }
  else {
    acc ??= new Float32Array(3 * N); acc.fill(0);
    for (let k = 0; k < n; k++) { scene(film, f + ((k + 0.5) / n - 0.5) * open); const { r, g, b } = B!; for (let i = 0; i < BN; i++) { acc[i]! += r[i]! / n; acc[N + i]! += g[i]! / n; acc[2 * N + i]! += b[i]! / n; } }
    R = acc.subarray(0, N); G = acc.subarray(N, 2 * N); C = acc.subarray(2 * N);
  }
  const img = ctx.createImageData(BW, BH), d = new Uint32Array(img.data.buffer);
  const enc = (c: number, t: number) => { const x = c <= 0 ? 0 : c >= 1 ? 4096 : c * 4096, i = x | 0, k = LUT[i]!, e = k + (LUT[Math.min(4096, i + 1)]! - k) * (x - i) + t; return e >= 255 ? 255 : e | 0; };
  for (let i = 0; i < BN; i++) { const t = NOISE[i]!; d[i] = 0xff000000 | (enc(C[i]!, t) << 16) | (enc(G[i]!, t) << 8) | enc(R[i]!, t); }
  ctx.putImageData(img, 0, 0);
  ctx.save(); ctx.setTransform(1 / S, 0, 0, 1 / S, 0, 0);
  // Edges of the glass, printed words and everything in front
  for (const p of panesAt(film, f)) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate((p.angle * Math.PI) / 180);
    const w = p.w / 2, y = p.h / 2, o = (p.open * Math.PI) / 180, L = p.hinge === "left" ? 1 : -1, far = (p.w * Math.cos(o) * 2600) / (2600 - p.w * Math.sin(o)), k = 2600 / (2600 - p.w * Math.sin(o));
    const a = -w * L, b = a + far * L, thick = p.open > 0.05 ? 3 + 5 * Math.sin(o) : 3;
    ctx.beginPath(); ctx.moveTo(a, -y); ctx.lineTo(b, -y * k); ctx.lineTo(b, y * k); ctx.lineTo(a, y); ctx.closePath();
    ctx.strokeStyle = "rgba(0,0,0,.16)"; ctx.lineWidth = thick + 2.5; ctx.stroke(); ctx.strokeStyle = p.edge; ctx.globalAlpha = 0.35 + 0.5 * p.light; ctx.lineWidth = thick; ctx.stroke(); ctx.restore();
  }
  for (const l of lensesAt(film, f)) {
    ctx.beginPath(); ctx.arc(l.x, l.y, l.r + 1, 0, 7); ctx.strokeStyle = "rgba(0,0,0,.22)"; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = l.edge; ctx.lineWidth = 4; ctx.stroke();
  }
  for (const w of film.words) { if (!w.on && !w.front) continue; const q = wordAt(film, w, f); if (!q.shown || q.a < 0.003) continue; ctx.globalAlpha = q.a; ctx.fillStyle = q.color; drawWord(film, w, q, ctx, S); ctx.globalAlpha = 1; }
  ctx.restore();
};
