import { clamp, linear, mix } from "./ease";
import { bodyColor, fallOff, Film, groundAt, isOn, lightGround, lightOf, litShare, onScreen, orbAt, OrbState, ringShare, ringsAt, shapeOf, Shown, shownBox, showPile, showWord, fromLab, Word } from "./film";

const W = 1080, H = 1920, QW = 272, QH = 482;   // the quarter grid begins 2 px outside the frame
const TN = 4096, TABLE = (() => { const t = new Float32Array(TN + 2); for (let i = 0; i < t.length; i++) { const v = (i / TN) ** 2; t[i] = 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); } return t; })();
/** Still noise without low frequencies: breaks the steps of a blend and is too fine to be seen as dirt. */
const NOISE = (() => {
  const n = 256, a = new Float32Array(n * n), b = new Float32Array(n * n); let s = 24071;
  const r = () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return (s >>> 8) / 16777216; };
  for (let i = 0; i < a.length; i++) a[i] = r() + r() - 1;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let m = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) m += a[((y + j) & 255) * n + ((x + i) & 255)]!; b[y * n + x] = (a[y * n + x]! - m / 9) * 1.5; }
  return b;
})();
type Buf = { q: Float32Array; lit: Float32Array; ink: Float32Array; col: Float32Array; d: Float32Array; F: Float32Array; M: Float32Array; row: Float32Array; text: CanvasRenderingContext2D; img: ImageData };
let buf: Buf | null = null;
const get = (): Buf => (buf ??= { q: new Float32Array(QW * QH * 3), lit: new Float32Array(QW * QH), ink: new Float32Array(QW * QH * 3), col: new Float32Array(QW * QH * 3), d: new Float32Array(QW * QH), F: new Float32Array(W * H * 3), M: new Float32Array(W * H), row: new Float32Array(QW * 4), img: new ImageData(W, H), text: (() => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c.getContext("2d", { willReadFrequently: true })!; })() });
const paths = new Map<string, Path2D>();
const pathOf = (d: string) => { let p = paths.get(d); if (!p) { if (paths.size > 6000) paths.clear(); paths.set(d, (p = new Path2D(d))); } return p; };
const at4 = (a: Float32Array, x: number, y: number) => { const qx = (x + 2) / 4, qy = (y + 2) / 4, i = Math.min(QW - 2, Math.floor(qx)), j = Math.min(QH - 2, Math.floor(qy)), u = qx - i, v = qy - j, o = j * QW + i; return (a[o]! * (1 - u) + a[o + 1]! * u) * (1 - v) + (a[o + QW]! * (1 - u) + a[o + QW + 1]! * u) * v; };

/** One body (one orb, or a group that melts) over the picture. */
const body = (b: Buf, group: OrbState[]) => {
  const shapes = group.map(shapeOf), cols = group.map(bodyColor), k = group.length > 1 ? Math.max(...group.map((s) => s.orb.stick ?? 60)) : 0, soft = Math.max(...group.map((s) => s.edge * s.r * 1.1));
  const grow = 1.12, ext = (s: OrbState) => Math.max(s.a, s.lean ? Math.max(s.a, s.b) : 0) * grow + soft + 8, exb = (s: OrbState) => Math.max(s.b, s.lean ? Math.max(s.a, s.b) : 0) * grow + soft + 8;
  const X0 = Math.max(0, Math.floor(Math.min(...group.map((s) => s.x - ext(s))))), X1 = Math.min(W, Math.ceil(Math.max(...group.map((s) => s.x + ext(s))))), Y0 = Math.max(0, Math.floor(Math.min(...group.map((s) => s.y - exb(s))))), Y1 = Math.min(H, Math.ceil(Math.max(...group.map((s) => s.y + exb(s)))));
  if (X1 <= X0 || Y1 <= Y0) return;
  const i0 = Math.floor((X0 + 2) / 4), i1 = Math.min(QW - 1, Math.ceil((X1 + 2) / 4) + 1), j0 = Math.floor((Y0 + 2) / 4), j1 = Math.min(QH - 1, Math.ceil((Y1 + 2) / 4) + 1), { col, d, F, M } = b;
  // every orb of the group has its own softness: the distance is measured in widths of its edge
  const wide = group.map((s) => Math.max(0.7, s.edge * s.r * 1.1)), w0 = wide[0]!;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = i * 4 - 2, y = j * 4 - 2, o = j * QW + i; let D = 1e9, r = 0, g = 0, bl = 0, ws = 0;
    for (let n = 0; n < group.length; n++) {
      const q = shapes[n]!(x, y), e = q.d;
      D = n === 0 ? e : (() => { const h = clamp(0.5 + (0.5 * (e - D)) / k); return mix(e, D, h) - k * h * (1 - h); })();
      const w = group.length === 1 ? 1 : Math.exp(-clamp(e / (k * 0.55), -9, 40));
      if (w > 1e-9 && e < soft + 30 + k * 2) { const c = cols[n]!(q.u, q.v, q.p); r += w * c[0]; g += w * c[1]; bl += w * c[2]; ws += w; }
    }
    d[o] = D; if (ws > 0) { col[o * 3] = r / ws; col[o * 3 + 1] = g / ws; col[o * 3 + 2] = bl / ws; } else { const c = cols[0]!(0, 0, 0.9); col[o * 3] = c[0]; col[o * 3 + 1] = c[1]; col[o * 3 + 2] = c[2]; }
  }
  for (let y = Y0; y < Y1; y++) {
    const qy = (y + 2) / 4, j = Math.min(QH - 2, Math.floor(qy)), v = qy - j;
    for (let x = X0; x < X1; x++) {
      const qx = (x + 2) / 4, i = Math.min(QW - 2, Math.floor(qx)), u = qx - i, o = j * QW + i, p = o + QW, A = (1 - u) * (1 - v), B = u * (1 - v), C = (1 - u) * v, E = u * v;
      const D = d[o]! * A + d[o + 1]! * B + d[p]! * C + d[p + 1]! * E;
      if (D > w0) continue;
      let a = 1; if (D > -w0) { const t = 0.5 - D / (2 * w0); a = t * t * (3 - 2 * t); }
      const t = (y * W + x) * 3, O = o * 3, P = p * 3;
      for (let c = 0; c < 3; c++) F[t + c] = F[t + c]! * (1 - a) + a * (col[O + c]! * A + col[O + 3 + c]! * B + col[P + c]! * C + col[P + 3 + c]! * E);
      const m = y * W + x; if (a > M[m]!) M[m] = a;
    }
  }
};

const write = (b: Buf, w: Word, all: Shown[]) => {
  const ls = all.filter((q) => q.v > 0.004 && q.s > 0.01); if (!ls.length) return;
  const c = b.text, boxes = ls.map(shownBox), pad = Math.ceil(Math.max(...ls.map((l) => l.blur)) * 2 + 3), { F, M } = b;
  const x0 = Math.max(0, Math.floor(Math.min(...boxes.map((q) => q.x0)) - pad)), y0 = Math.max(0, Math.floor(Math.min(...boxes.map((q) => q.y0)) - pad)), x1 = Math.min(W, Math.ceil(Math.max(...boxes.map((q) => q.x1)) + pad)), y1 = Math.min(H, Math.ceil(Math.max(...boxes.map((q) => q.y1)) + pad)), bw = x1 - x0, bh = y1 - y0;
  if (bw < 1 || bh < 1) return;
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = "none"; c.globalAlpha = 1; c.clearRect(x0, y0, bw, bh); c.fillStyle = "#fff";
  for (const { l, v, blur, dx, dy, s, ox, oy, rot } of ls) {
    c.filter = blur > 0.4 ? `blur(${(blur * 0.6).toFixed(2)}px)` : "none"; c.globalAlpha = v;
    const k = Math.cos(rot) * s, n = Math.sin(rot) * s, ux = l.x - ox, uy = l.y - oy;
    c.setTransform(k, n, -n, k, ox + dx + ux * k - uy * n, oy + dy + ux * n + uy * k); c.fill(pathOf(l.d));
  }
  c.filter = "none"; c.globalAlpha = 1;
  const px = c.getImageData(x0, y0, bw, bh).data, own = w.color ? linear(w.color) : null, on = w.onOrb ? linear(w.onOrb) : null, lit = w.as === "lit";
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    let a = px[(y * bw + x) * 4 + 3]! / 255; if (a < 0.003) continue;
    const X = x0 + x, Y = y0 + y, m = Y * W + X, t = m * 3, o = on ? M[m]! : 0;
    if (lit) a *= litShare(at4(b.lit, X, Y));
    const qi = (Math.min(QH - 1, (Y + 4) >> 2) * QW + Math.min(QW - 1, (X + 4) >> 2)) * 3;
    for (let k = 0; k < 3; k++) { let v = own ? own[k]! : b.ink[qi + k]!; if (o > 0) v = v * (1 - o) + on![k]! * o; F[t + k] = F[t + k]! * (1 - a) + v * a; }
  }
};

/** One frame of the film, from its data alone. */
export const paint = (film: Film, f: number, ctx: CanvasRenderingContext2D) => {
  const b = get(), { q, lit, ink, F, M } = b, g = groundAt(film, f), orbs = film.orbs.filter((o) => isOn(o, f)).map((o) => orbAt(film, o.name, f)), rings = ringsAt(film, f), lights = orbs.map(lightOf), shapes = orbs.map(shapeOf);
  const lab3 = [0, 0, 0] as [number, number, number], ls = lights.map((l) => ({ k: 0, rgb: l.rgb })), rs = rings.map((r) => ({ k: 0, c: r.c }));
  const typeB = fromLab(g.tb);
  for (let j = 0, o = 0; j < QH; j++) for (let i = 0; i < QW; i++, o++) {
    const x = i * 4 - 2, y = j * 4 - 2, t = typeof g.t === "number" ? g.t : g.t(x, y); let most = 0;
    for (let c = 0; c < 3; c++) lab3[c] = mix(g.a[c]!, g.b[c]!, t);
    for (let n = 0; n < orbs.length; n++) { const k = lights[n]!.k < 0.002 ? 0 : lights[n]!.k * fallOff(orbs[n]!, shapes[n]!(x, y).d); ls[n]!.k = k; if (k > most) most = k; }
    for (let n = 0; n < rings.length; n++) rs[n]!.k = ringShare(rings[n]!, x, y);
    const c = lightGround(lab3, ls, rs); q[o * 3] = c[0]; q[o * 3 + 1] = c[1]; q[o * 3 + 2] = c[2]; lit[o] = most;
    const k = t >= 1 ? typeB : fromLab([mix(g.ta[0], g.tb[0], t), mix(g.ta[1], g.tb[1], t), mix(g.ta[2], g.tb[2], t)]); ink[o * 3] = k[0]; ink[o * 3 + 1] = k[1]; ink[o * 3 + 2] = k[2];
  }
  for (let y = 0; y < H; y++) {
    const qy = (y + 2) / 4, j = Math.min(QH - 2, Math.floor(qy)), v = qy - j;
    for (let x = 0, t = y * W * 3; x < W; x++, t += 3) { const qx = (x + 2) / 4, i = Math.min(QW - 2, Math.floor(qx)), u = qx - i, O = (j * QW + i) * 3, P = O + QW * 3, A = (1 - u) * (1 - v), B = u * (1 - v), C = (1 - u) * v, E = u * v; F[t] = q[O]! * A + q[O + 3]! * B + q[P]! * C + q[P + 3]! * E; F[t + 1] = q[O + 1]! * A + q[O + 4]! * B + q[P + 1]! * C + q[P + 4]! * E; F[t + 2] = q[O + 2]! * A + q[O + 5]! * B + q[P + 2]! * C + q[P + 5]! * E; }
  }
  M.fill(0);
  const words = film.words.filter((w) => onScreen(w, f));
  for (const w of words) if (w.behind) write(b, w, showWord(film, w, f));
  const done = new Set<string>(), groups: OrbState[][] = [];
  for (const s of orbs) { const n = s.orb.group; if (!n) groups.push([s]); else if (!done.has(n)) { done.add(n); groups.push(orbs.filter((p) => p.orb.group === n)); } }
  // what goes round another orb and is on its far side is drawn first
  for (const s of [...groups.filter((p) => p[0]!.side < 0), ...groups.filter((p) => p[0]!.side >= 0)]) body(b, s);
  for (const w of words) if (!w.behind) write(b, w, showWord(film, w, f));
  for (const p of film.piles ?? []) for (const line of showPile(film, p, f)) write(b, line.word, line.ls);
  const d = b.img.data, gr = (film.grain ?? 1) * 1.1;
  for (let y = 0, t = 0, p = 0; y < H; y++) for (let x = 0, n = (y & 255) * 256; x < W; x++, t += 3, p += 4) {
    const z = NOISE[n + (x & 255)]! * gr + 0.5;
    for (let c = 0; c < 3; c++) { const v = Math.sqrt(Math.min(1, F[t + c]!)) * TN, i = v | 0; d[p + c] = TABLE[i]! + (TABLE[i + 1]! - TABLE[i]!) * (v - i) + z; }
    d[p + 3] = 255;
  }
  ctx.putImageData(b.img, 0, 0);
};
