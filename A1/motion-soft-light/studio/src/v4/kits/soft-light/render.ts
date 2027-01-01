import { clamp, linear } from "./ease";
import { boxOf, Film, lensAt, onScreen, place, roomAt, showOf, sky, statesAt, withinOf, Word, Letter } from "./film";
import { here, lit, LightState, shadowOf, tone } from "./light";

const W = 1080, H = 1920, HW = 540, HH = 960, QW = 272, QH = 482;
const TN = 8192, TM = Math.sqrt(9), TABLE = (() => { const t = new Float32Array(TN + 2); for (let i = 0; i < t.length; i++) { const v = tone(((i / TN) * TM) ** 2); t[i] = 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); } return t; })();
/** Still noise without low frequencies: it breaks the steps of a gradient and is too fine to be seen as dirt. */
const NOISE = (() => {
  const n = 256, a = new Float32Array(n * n), b = new Float32Array(n * n); let s = 12345;
  const r = () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return (s >>> 8) / 16777216; };
  for (let i = 0; i < a.length; i++) a[i] = r() + r() - 1;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let m = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) m += a[((y + j) & 255) * n + ((x + i) & 255)]!; b[y * n + x] = (a[y * n + x]! - m / 9) * 1.5; }
  return b;
})();

type Buf = { /** all light on the wall, a quarter of the size */ U: Float32Array; /** what the letters take away from it, half size */ D: Float32Array; occ: Float32Array; alb: Float32Array; face: Float32Array; emit: Float32Array; row: Float32Array; line: Float32Array; loss: Float32Array; q: Float32Array; t1: Float32Array; t2: Float32Array; half: CanvasRenderingContext2D; full: CanvasRenderingContext2D; img: ImageData };
let buf: Buf | null = null;
const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true })!; x.fillStyle = "#fff"; return x; };
const get = (): Buf => (buf ??= { U: new Float32Array(QW * QH * 3), D: new Float32Array(HW * HH * 3), occ: new Float32Array(HW * HH), alb: new Float32Array(W * H * 3), face: new Float32Array(W * H), emit: new Float32Array(W * H * 3), row: new Float32Array(QW * 3), line: new Float32Array(W * 3), loss: new Float32Array(W * 3), q: new Float32Array(QW * QH), t1: new Float32Array(HW * HH), t2: new Float32Array(HW * HH), half: canvas(HW, HH), full: canvas(W, H), img: new ImageData(W, H) });
const paths = new Map<string, Path2D>();
const pathOf = (d: string) => { let p = paths.get(d); if (!p) { p = new Path2D(d); paths.set(d, p); } return p; };

/** Three boxes in each direction with broken widths, in float: smooth when the radius moves, no steps in wide shadows. */
const blurBox = (a: Float32Array, t: Float32Array, w: number, h: number, sigma: number) => {
  const r = (Math.sqrt(4 * sigma * sigma + 1) - 1) / 2, R = Math.floor(r), fr = r - R, k = 1 / (2 * r + 1);
  if (sigma < 0.25) return;
  const pass = (s: Float32Array, d: Float32Array, n: number, m: number, st: number, sn: number) => {
    for (let j = 0; j < m; j++) {
      const o = j * sn; let sum = 0;
      for (let i = 0; i <= Math.min(R, n - 1); i++) sum += s[o + i * st]!;
      for (let i = 0; i < n; i++) {
        const e0 = i - R - 1, e1 = i + R + 1;
        d[o + i * st] = (sum + fr * ((e0 >= 0 ? s[o + e0 * st]! : 0) + (e1 < n ? s[o + e1 * st]! : 0))) * k;
        if (e1 < n) sum += s[o + e1 * st]!;
        if (i - R >= 0) sum -= s[o + (i - R) * st]!;
      }
    }
  };
  pass(a, t, w, h, 1, w); pass(t, a, w, h, 1, w); pass(a, t, w, h, 1, w); pass(t, a, h, w, w, 1); pass(a, t, h, w, w, 1); pass(t, a, h, w, w, 1);
};

type Lens = { x: number; y: number; zoom: number };
type Shown = { l: Letter; v: number; blur: number; up: number };
/** Letters into the half-size canvas under one transform, read back, blurred, handed to `put` for every pixel that has something. */
const stamp = (b: Buf, ls: Shown[], m: ((l: Letter) => [number, number, number, number, number])[], sigma: number, put: (i: number, v: number) => void, area: number[]) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const c = b.half;
  for (const q of m) ls.forEach(({ l }) => { const [a, sh, d, e, g] = q(l); for (const X of [l.x0, l.x1]) for (const Y of [l.y0, l.y1]) { const x = a * X + e, y = sh * X + d * Y + g; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } });
  const pad = Math.ceil(sigma * 3 + 2);
  x0 = Math.max(0, Math.floor(x0 - pad)); y0 = Math.max(0, Math.floor(y0 - pad)); x1 = Math.min(HW, Math.ceil(x1 + pad)); y1 = Math.min(HH, Math.ceil(y1 + pad));
  const w = x1 - x0, h = y1 - y0;
  if (w <= 0 || h <= 0) return;
  area[0] = Math.min(area[0]!, x0); area[1] = Math.min(area[1]!, y0); area[2] = Math.max(area[2]!, x1); area[3] = Math.max(area[3]!, y1);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(x0, y0, w, h);
  for (const q of m) ls.forEach(({ l, v }) => { if (v < 0.004) return; const [a, sh, d, e, g] = q(l); c.globalAlpha = v; c.setTransform(a, sh, 0, d, a * l.x + e, sh * l.x + d * l.y + g); c.fill(pathOf(l.d)); });
  const px = c.getImageData(x0, y0, w, h).data, s = b.t1;
  for (let i = 0, n = w * h; i < n; i++) s[i] = px[i * 4 + 3]! / 255;
  blurBox(s, b.t2, w, h, sigma);
  for (let y = 0; y < h; y++) for (let x = 0, i = y * w, o = (y0 + y) * HW + x0; x < w; x++, i++, o++) if (s[i]! > 0.0008) put(o, s[i]!);
};

const quarter = (s: LightState, lens: Lens, q: Float32Array, fn: (x: number, y: number) => number) => {
  for (let j = 0; j < QH; j++) { const y = (j * 4 - 2 - 960) / lens.zoom + lens.y; for (let i = 0; i < QW; i++) q[j * QW + i] = fn((i * 4 - 2 - 540) / lens.zoom + lens.x, y); }
};

/** One frame of the film, from its data alone. */
export const paint = (film: Film, f: number, ctx: CanvasRenderingContext2D) => {
  const b = get(), room = roomAt(film, f), lens = lensAt(film, f), Z = lens.zoom;
  const states = statesAt(film, f).filter((s) => s.p > 0.0005), all = statesAt(film, f);
  const shown = film.words.filter((w) => onScreen(w, f)).map((w) => { const ls = place(film, w, f); return { w, ls: ls.filter((l) => !w.hide?.includes(l.i)).map((l) => ({ l, ...showOf(w, l, f, film.frames) })) }; }).filter((q) => q.ls.some((l) => l.v > 0.004));
  // screen = world * Z + offset; the half-size canvas has half of both
  const ox = 540 - lens.x * Z, oy = 960 - lens.y * Z, hz = Z / 2, hox = ox / 2, hoy = oy / 2;
  const { U, D, occ } = b, clear = (): number[] => [HW, HH, 0, 0];
  for (let j = 0, i = 0; j < QH; j++) for (let k = 0; k < QW; k++) { const v = room.ambient * Math.max(0.2, sky((k * 4 - 2 - ox) / Z, (j * 4 - 2 - oy) / Z)); for (let c = 0; c < 3; c++, i++) U[i] = room.dark[c]! * v; }
  // where letters change the light: the rest of the picture is not touched
  const lost = clear();
  D.fill(0);
  states.forEach((s) => {
    const at = clear(); let any = false;
    const casts = shown.filter((q) => q.w.as === "cast" && q.w.by === s.light.name);
    // A light that carries a word has the shape of the word; the room still gets its share back
    let share = 0; for (const c of casts) for (const l of c.ls) share = Math.max(share, l.v);
    const slope = s.light.kind === "window" ? Math.tan((s.dir * Math.PI) / 180) : 0;
    if (share < 1 || !casts.length) quarter(s, lens, b.q, lit(s)); else b.q.fill(0);
    if (share > 0) {
      const g = casts[0]!, box = boxOf(g.ls.map((l) => l.l)), cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, bo = s.light.bounce ?? 0.1;
      for (let j = 0; j < QH; j++) { const y = (j * 4 - 2 - 960) / Z + lens.y; for (let i = 0; i < QW; i++) { const x = (i * 4 - 2 - 540) / Z + lens.x, o = j * QW + i; b.q[o] = b.q[o]! * (1 - share) + share * bo * 360000 / ((x - cx) ** 2 + (y - cy) ** 2 + 360000); } }
    }
    for (const { w, ls } of shown) {
      const raised = (w.as ?? "raised") === "raised" && share < 0.5, shade = w.as === "shade" && w.by === s.light.name;
      if (!raised && !shade) continue;
      const box = boxOf(ls.map((l) => l.l)), up = Math.max(...ls.map((l) => l.up)), soft = ls.reduce((a, l) => a + l.blur, 0) / ls.length, lift = (w.lift ?? 24) * up;
      if (lift < 0.5 && raised) continue;
      if (!any) { occ.fill(0); any = true; }
      if (shade) {
        const m = (box[0] + box[2]) / 2, blur = shadowOf(s, m, (box[1] + box[3]) / 2, w.lift ?? 40).blur;
        stamp(b, ls, [() => [hz, slope * hz, hz, hox, hoy - slope * m * hz]], ((blur + soft) * hz) * 0.6, (i, v) => { if (v > occ[i]!) occ[i] = v; }, at);
        continue;
      }
      let reach = 0; for (const x of [box[0], box[2]]) for (const y of [box[1], box[3]]) { const q = shadowOf(s, x, y, lift); reach = Math.max(reach, Math.hypot(q.dx, q.dy)); }
      // The body of a letter throws one closed shadow: copies little more than 1 px apart, in a few bands that get softer with their distance from the wall.
      // The bands overlap and are all equally dark, or their borders would show
      const N = Math.max(1, Math.min(5, Math.ceil(reach / 14))), kind = s.light.kind, sub = Math.max(2, Math.min(44, Math.ceil((1.6 * reach) / N / 1.2)));
      const mx = (box[0] + box[2]) / 2, my = (box[1] + box[3]) / 2;
      for (let j = 1; j <= N; j++) {
        const at1 = Array.from({ length: sub + 1 }, (_, n) => (lift * Math.max(0, j - 1.6 + (1.6 * n) / sub)) / N).map((h) => (l: Letter): [number, number, number, number, number] => {
          if (kind === "disc" || kind === "cone") { const g = s.z / Math.max(20, s.z - h); return [hz * g, 0, hz * g, hox + s.x * (1 - g) * hz, hoy + s.y * (1 - g) * hz]; }
          const q = shadowOf(s, (l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2, h);
          return [hz, 0, hz, hox + q.dx * hz, hoy + q.dy * hz];
        });
        const blur = shadowOf(s, mx, my, (lift * (j - 0.3)) / N).blur;
        stamp(b, ls, at1, ((blur + soft) * hz) * 0.6, (i, v) => { if (v > occ[i]!) occ[i] = v; }, at);
      }
    }
    const [r, g, bl] = s.rgb.map((v) => v * s.p) as [number, number, number], q = b.q;
    for (let i = 0, k = 0; i < q.length; i++, k += 3) { const e = q[i]!; U[k] = U[k]! + e * r; U[k + 1] = U[k + 1]! + e * g; U[k + 2] = U[k + 2]! + e * bl; }
    if (any) for (let y = at[1]!; y < at[3]!; y++) {
      const qy = (y * 2 + 3) / 4, j = Math.floor(qy), fy = qy - j, a = j * QW;
      for (let x = at[0]!, p = y * HW + x; x < at[2]!; x++, p++) {
        const m = occ[p]!;
        if (m === 0) continue;
        const qx = (x * 2 + 3) / 4, i = Math.floor(qx), fx = qx - i, o = a + i, k = p * 3;
        const e = 0.94 * m * ((q[o]! * (1 - fx) + q[o + 1]! * fx) * (1 - fy) + (q[o + QW]! * (1 - fx) + q[o + QW + 1]! * fx) * fy);
        D[k] = D[k]! + e * r; D[k + 1] = D[k + 1]! + e * g; D[k + 2] = D[k + 2]! + e * bl;
      }
    }
    const grow = (m: number[]) => { lost[0] = Math.min(lost[0]!, m[0]!); lost[1] = Math.min(lost[1]!, m[1]!); lost[2] = Math.max(lost[2]!, m[2]!); lost[3] = Math.max(lost[3]!, m[3]!); };
    if (any) grow(at);
    const more = clear();
    for (const { ls } of casts) {
      const m = (() => { const x = boxOf(ls.map((l) => l.l)); return (x[0] + x[2]) / 2; })(), soft = ls.reduce((a, l) => a + l.blur, 0) / ls.length;
      stamp(b, ls, [() => [hz, slope * hz, hz, hox, hoy - slope * m * hz]], (soft + 1.2) * hz * 0.6, (i, v) => { i *= 3; v *= 2.6; D[i] = D[i]! - v * r; D[i + 1] = D[i + 1]! - v * g; D[i + 2] = D[i + 2]! - v * bl; }, more);
    }
    if (casts.length) grow(more);
  });
  // Paint of the wall and of the letters
  const { alb, face } = b, [w0, w1, w2] = room.wall;
  for (let i = 0; i < alb.length; i += 3) { alb[i] = w0; alb[i + 1] = w1; alb[i + 2] = w2; }
  face.fill(0);
  const main = states.reduce<LightState | null>((a, s) => (!a || s.p > a.p ? s : a), null);
  for (const { w, ls } of shown) {
    const as = w.as ?? "raised";
    if (as === "cast" || as === "shade") continue;
    const c = b.full, box = boxOf(ls.map((l) => l.l)), most = Math.max(...ls.map((l) => l.blur)) * Z, pad = Math.ceil(most * 2 + 3);
    const x0 = Math.max(1, Math.floor(box[0] * Z + ox - pad)), y0 = Math.max(1, Math.floor(box[1] * Z + oy - pad)), x1 = Math.min(W - 1, Math.ceil(box[2] * Z + ox + pad)), y1 = Math.min(H - 1, Math.ceil(box[3] * Z + oy + pad)), bw = x1 - x0, bh = y1 - y0;
    if (bw < 3 || bh < 3) continue;
    c.setTransform(1, 0, 0, 1, 0, 0); c.filter = "none"; c.clearRect(x0, y0, bw, bh);
    for (const { l, v, blur } of ls) { if (v < 0.004) continue; c.filter = blur * Z > 0.4 ? `blur(${(blur * Z * 0.6).toFixed(2)}px)` : "none"; c.globalAlpha = v; c.setTransform(Z, 0, 0, Z, l.x * Z + ox, l.y * Z + oy); c.fill(pathOf(l.d)); }
    c.filter = "none";
    const px = c.getImageData(x0, y0, bw, bh).data, up = Math.max(...ls.map((l) => l.up));
    const pt = w.color ? linear(w.color) : as === "ink" ? room.ink : (room.face.map((v, i) => room.wall[i]! + (v - room.wall[i]!) * up) as [number, number, number]);
    const part = withinOf(film, w, f);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const i = (y * bw + x) * 4 + 3;
      let a = px[i]! / 255;
      if (part && a >= 0.003) a *= part((x0 + x - ox) / Z, (y0 + y - oy) / Z);
      if (a < 0.003) continue;
      let k = 1;
      if (as === "raised" && main && x > 1 && y > 1 && x < bw - 2 && y < bh - 2) {
        // The edge that looks at the light is brighter, the other one darker
        const gx = px[i + 8]! + px[i + 4]! - px[i - 4]! - px[i - 8]!, gy = px[i + 8 * bw]! + px[i + 4 * bw]! - px[i - 4 * bw]! - px[i - 8 * bw]!;
        if (gx || gy) { const wx = (x0 + x - ox) / Z, wy = (y0 + y - oy) / Z, q = shadowOf(main, wx, wy, 20), n = Math.hypot(q.dx, q.dy) + 6; k = 1 + 0.42 * clamp((gx * q.dx + gy * q.dy) / (n * 420), -1, 1) * up; }
      }
      const o = (y0 + y) * W + x0 + x, t = o * 3;
      alb[t] = alb[t]! * (1 - a) + pt[0]! * k * a; alb[t + 1] = alb[t + 1]! * (1 - a) + pt[1]! * k * a; alb[t + 2] = alb[t + 2]! * (1 - a) + pt[2]! * k * a;
      if (as === "raised") face[o] = face[o]! + (1 - face[o]!) * a;
    }
  }
  // The lamps themselves: light that goes straight to the eye. Kept as "paint" with its own light: L = alb * light + emit.
  const { emit } = b, glass = [0.05, 0.043, 0.038], glow: [number, number] = [H, 0];
  const shine = (o: number, y: number, rgb: readonly number[], e: number, a: number) => {
    if (y < glow[0]) glow[0] = y; if (y > glow[1]) glow[1] = y;
    for (let c = 0; c < 3; c++) { alb[o * 3 + c] = alb[o * 3 + c]! * (1 - a) + glass[c]! * a; emit[o * 3 + c] = emit[o * 3 + c]! + rgb[c]! * e * a; }
  };
  for (const s of all) {
    if (!here(s.light, f)) continue;
    const kind = s.light.kind, e = s.heat * 3, white = s.heat * s.heat * 1.7, hot = s.rgb.map((v) => v + white / Math.max(0.001, e));
    if (kind === "disc" && s.light.seen !== false && (s.light.cord || s.heat > 0.0005)) {
      const X = s.x * Z + ox, Y = s.y * Z + oy, R = s.r * Z, CX = X + s.cover * R, CY = Y + s.coverY * R, CR = s.coverR * R;
      if (s.light.cord) {
        const HX = s.hookX * Z + ox, HY = s.hookY * Z + oy, len = Math.hypot(X - HX, Y - HY), hw = 1.5 * Math.max(1, Math.sqrt(Z)), pale = 0.2126 * w0 + 0.7152 * w1 + 0.0722 * w2 > 0.2;
        for (let y = 0; y < Math.min(H, Y - R + 1); y++) { const cx = HX + ((X - HX) * (y + 0.5 - HY)) / (Y - HY), slant = len / Math.max(1, Y - HY); for (let x = Math.max(0, Math.floor(cx - 5)); x < Math.min(W, cx + 6); x++) { const a = clamp(hw + 0.5 - Math.abs(x + 0.5 - cx) / slant); if (a > 0) { const t = (y * W + x) * 3; for (let c = 0; c < 3; c++) alb[t + c] = alb[t + c]! * (1 - a) + a * (pale ? room.ink[c]! : room.face[c]! * (0.3 + 0.25 * Math.min(1, s.heat * 3))); face[y * W + x] = Math.max(face[y * W + x]!, a); } } }
      }
      for (let y = Math.max(0, Math.floor(Y - R - 2)); y < Math.min(H, Y + R + 2); y++) for (let x = Math.max(0, Math.floor(X - R - 2)); x < Math.min(W, X + R + 2); x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y), edge = Math.max(1, R * 0.045);
        let a = clamp((R - d) / edge + 0.5);
        if (a <= 0) continue;
        if (!s.light.cord) a *= clamp(s.heat * 12);
        if (s.cover < 8) a *= clamp((Math.hypot(x + 0.5 - CX, y + 0.5 - CY) - CR) / Math.max(1, edge * 0.6) + 0.5);
        const q = e * (0.72 + 0.28 * Math.sqrt(Math.max(0, 1 - (d / R) ** 2)));
        shine(y * W + x, y, hot, q, a);
      }
    }
    if (kind === "slit" && s.heat > 0.0005) {
      const X0 = (s.x - s.w / 2) * Z + ox, X1 = (s.x + s.w / 2) * Z + ox, Y = s.y * Z + oy, R = (s.r / 2) * Z;
      for (let y = Math.max(0, Math.floor(Y - R - 2)); y < Math.min(H, Y + R + 2); y++) for (let x = Math.max(0, Math.floor(X0 - 2)); x < Math.min(W, X1 + 2); x++) {
        const a = clamp(s.heat * 12) * clamp(R - Math.abs(y + 0.5 - Y) + 0.5) * clamp((x + 0.5 - X0) / 3 + 0.5) * clamp((X1 - x - 0.5) / 3 + 0.5);
        if (a > 0) shine(y * W + x, y, hot, e, a);
      }
    }
  }
  const d = b.img.data, eye = room.eye, gr = (film.grain ?? 1) * 1.1, sc = TN / TM, { row, line, loss } = b;
  for (let y = 0; y < H; y++) {
    const qy = (y + 2.5) / 4, j = Math.floor(qy), fy = qy - j, u = j * QW * 3, ny = (y & 255) * 256;
    for (let i = 0; i < QW * 3; i++) row[i] = U[u + i]! * (1 - fy) + U[u + QW * 3 + i]! * fy;
    for (let x = 0, k = 0; x < W; x++, k += 3) { const m = (x + 2) >> 2, fx = (((x + 2) & 3) + 0.5) / 4, n = m * 3, g = 1 - fx; line[k] = row[n]! * g + row[n + 3]! * fx; line[k + 1] = row[n + 1]! * g + row[n + 4]! * fx; line[k + 2] = row[n + 2]! * g + row[n + 5]! * fx; }
    const hy = Math.min(HH - 1.001, Math.max(0, (y - 0.5) / 2)), hj = Math.floor(hy), hf = hy - hj, dark = hj + 1 >= lost[1]! && hj < lost[3]!, lamp = y >= glow[0] && y <= glow[1];
    const X0 = dark ? Math.max(1, lost[0]! * 2 - 2) : W, X1 = dark ? Math.min(W - 2, lost[2]! * 2 + 2) : 0;
    for (let x = X0; x < X1; x++) { const m = (x - 1) >> 1, fx = (x & 1) ? 0.25 : 0.75, i = Math.min(HW - 2, m), o = (hj * HW + i) * 3, q = o + HW * 3; for (let c = 0; c < 3; c++) loss[x * 3 + c] = (D[o + c]! * (1 - fx) + D[o + 3 + c]! * fx) * (1 - hf) + (D[q + c]! * (1 - fx) + D[q + 3 + c]! * fx) * hf; }
    for (let x = 0, o = y * W, k = 0; x < W; x++, o++, k += 3) {
      const t = o * 3, p = o * 4, z = NOISE[ny + (x & 255)]! * gr + 0.5;
      let r = line[k]!, g = line[k + 1]!, l = line[k + 2]!;
      if (x >= X0 && x < X1) { const h = 1 - face[o]!; r = Math.max(0, r - loss[k]! * h); g = Math.max(0, g - loss[k + 1]! * h); l = Math.max(0, l - loss[k + 2]! * h); }
      r *= alb[t]! * eye; g *= alb[t + 1]! * eye; l *= alb[t + 2]! * eye;
      if (lamp) { r += emit[t]!; g += emit[t + 1]!; l += emit[t + 2]!; }
      d[p] = TABLE[Math.min(TN, (Math.sqrt(r) * sc) | 0)]! + z; d[p + 1] = TABLE[Math.min(TN, (Math.sqrt(g) * sc) | 0)]! + z; d[p + 2] = TABLE[Math.min(TN, (Math.sqrt(l) * sc) | 0)]! + z;
      d[p + 3] = 255;
    }
  }
  if (glow[1] >= glow[0]) emit.fill(0, glow[0] * W * 3, (glow[1] + 1) * W * 3);
  ctx.putImageData(b.img, 0, 0);
};
