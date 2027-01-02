import baloo from "./faces/baloo.json";
import balooText from "./faces/baloo-text.json";
import chivo from "./faces/chivo.json";
import chivoText from "./faces/chivo-text.json";
import slab from "./faces/slab.json";
import slabText from "./faces/slab-text.json";

type Face = { upm: number; cap: number; x: number; glyphs: Record<string, unknown>; kern: Record<string, number> };
/** A new face: run tools/add_face.py, import its json above and add it here. "<name>-text" is the lighter cut for small crisp lines. */
export const FACES: Record<string, Face> = { chivo, "chivo-text": chivoText, baloo, "baloo-text": balooText, slab, "slab-text": slabText } as never;
type Glyph = [number, string, number, number, number, number];

export const faceOf = (name: string): Face => {
  const f = FACES[name];
  if (!f) throw new Error(`no face "${name}"; there are ${Object.keys(FACES).join(", ")}`);
  return f;
};

/** Text set in one face. size = height of a capital in px. Every letter with its place; y runs up from the base line. */
export type Line = { w: number; k: number; x0: number; x1: number; y0: number; y1: number; letters: { c: string; d: string; x: number; word: number }[] };
const lines = new Map<string, Line>();
export const setLine = (say: string, face: string, size: number, track = 0): Line => {
  const key = `${say}|${face}|${size}|${track}`, had = lines.get(key);
  if (had) return had;
  const F = faceOf(face), k = size / F.cap;
  let x = 0, word = 0, prev = "", x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const letters: Line["letters"] = [];
  for (const c of say) {
    const g = F.glyphs[c] as Glyph | undefined;
    if (!g) throw new Error(`face ${face} has no letter "${c}" (in "${say}")`);
    if (prev) x += ((F.kern[prev + c] ?? 0) + (track * F.upm) / 1000) * k;
    if (c === " ") word++;
    else {
      letters.push({ c, d: g[1], x, word });
      x0 = Math.min(x0, x + g[2] * k); x1 = Math.max(x1, x + g[4] * k); y0 = Math.min(y0, g[3] * k); y1 = Math.max(y1, g[5] * k);
    }
    x += g[0] * k; prev = c;
  }
  const out = { w: x, k, x0, x1, y0, y1, letters };
  lines.set(key, out);
  return out;
};
/** Real width of the letters, without side bearings. */
export const widthOf = (say: string, face: string, size: number, track = 0) => { const l = setLine(say, face, size, track); return l.x1 - l.x0; };
/** The size at which a text is exactly w px wide. */
export const fit = (say: string, w: number, face: string, track = 0) => (w / widthOf(say, face, 100, track)) * 100;

type Poly = number[];
export const flatten = (d: string, k: number, ox: number, oy: number): Poly[] => {
  const t = d.match(/[MLHVQCZ]|-?\d*\.?\d+/g) ?? [], out: Poly[] = [];
  let i = 0, c = "", x = 0, y = 0, cur: Poly = [];
  const n = () => Number(t[i++]), put = (a: number, b: number) => { x = a; y = b; cur.push(ox + a * k, oy + b * k); };
  while (i < t.length) {
    if (/[A-Z]/.test(t[i]!)) c = t[i++]!;
    if (c === "M") { cur = []; out.push(cur); put(n(), n()); c = "L"; }
    else if (c === "L") put(n(), n());
    else if (c === "H") put(n(), y);
    else if (c === "V") put(x, n());
    else if (c === "Q") { const a = x, b = y, p = n(), q = n(), r = n(), s = n(); for (let j = 1; j <= 8; j++) { const u = j / 8, v = 1 - u; put(v * v * a + 2 * v * u * p + u * u * r, v * v * b + 2 * v * u * q + u * u * s); } }
    else if (c === "C") { const a = x, b = y, p = n(), q = n(), r = n(), s = n(), e = n(), g = n(); for (let j = 1; j <= 10; j++) { const u = j / 10, v = 1 - u; put(v * v * v * a + 3 * v * v * u * p + 3 * v * u * u * r + u * u * u * e, v * v * v * b + 3 * v * v * u * q + 3 * v * u * u * s + u * u * u * g); } }
    else if (c === "Z") { /* closed by the scan */ }
  }
  return out;
};

/** Exact squared distance transform of one row (Felzenszwalb). */
const edt = (f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) => {
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s = 0;
    do { const p = v[k]!; s = (f[q]! + q * q - f[p]! - p * p) / (2 * q - 2 * p); } while (s <= z[k]! && --k > -1);
    k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) { while (z[k + 1]! < q) k++; const p = v[k]!; d[q] = (q - p) * (q - p) + f[p]!; }
};
const field = (on: Uint8Array, w: number, h: number, want: number) => {
  const g = new Float64Array(w * h), m = Math.max(w, h) + 1, f = new Float64Array(m), d = new Float64Array(m), v = new Int32Array(m), z = new Float64Array(m + 1);
  for (let i = 0; i < g.length; i++) g[i] = on[i] === want ? 0 : 1e12;
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]!; edt(f, h, d, v, z); for (let y = 0; y < h; y++) g[y * w + x] = d[y]!; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]!; edt(f, w, d, v, z); for (let x = 0; x < w; x++) g[y * w + x] = d[x]!; }
  return g;
};

/** A text as a distance field in px: below 0 inside a letter. x from the middle of the text, y up from the base line. */
export type Shape = { w: number; h: number; y0: number; at: (x: number, y: number) => number };
const shapes = new Map<string, Shape>();
export const shapeOf = (say: string, face: string, size: number, track = 0): Shape => {
  const key = `${say}|${face}|${size}|${track}`, had = shapes.get(key);
  if (had) return had;
  const l = setLine(say, face, size, track), pitch = Math.max(1, size / 110), pad = 6;
  const w = Math.ceil((l.x1 - l.x0) / pitch) + 2 * pad, h = Math.ceil((l.y1 - l.y0) / pitch) + 2 * pad;
  const on = new Uint8Array(w * h);
  const polys = l.letters.flatMap((q) => flatten(q.d, l.k / pitch, (q.x - l.x0) / pitch + pad, -l.y0 / pitch + pad));
  for (let y = 0; y < h; y++) {
    const yy = y + 0.5, hits: [number, number][] = [];
    for (const p of polys) for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length, ax = p[i]!, ay = p[i + 1]!, bx = p[j]!, by = p[j + 1]!;
      if (ay <= yy !== by <= yy) hits.push([ax + ((yy - ay) / (by - ay)) * (bx - ax), by > ay ? 1 : -1]);
    }
    hits.sort((a, b) => a[0] - b[0]);
    for (let i = 0, wind = 0; i < hits.length - 1; i++) { wind += hits[i]![1]; if (wind) for (let x = Math.max(0, Math.ceil(hits[i]![0] - 0.5)); x + 0.5 < hits[i + 1]![0] && x < w; x++) on[y * w + x] = 1; }
  }
  const outD = field(on, w, h, 1), inD = field(on, w, h, 0), sd = new Float32Array(w * h);
  for (let i = 0; i < sd.length; i++) sd[i] = (on[i] ? 0.5 - Math.sqrt(inD[i]!) : Math.sqrt(outD[i]!) - 0.5) * pitch;
  const mid = (l.x1 - l.x0) / 2;
  const shape: Shape = {
    w: l.x1 - l.x0, h: l.y1, y0: l.y0,
    at: (x, y) => {
      let u = (x + mid) / pitch + pad - 0.5, v = (y - l.y0) / pitch + pad - 0.5, far = 0;
      const cu = Math.min(w - 1.001, Math.max(0, u)), cv = Math.min(h - 1.001, Math.max(0, v));
      if (cu !== u || cv !== v) { far = Math.hypot(u - cu, v - cv) * pitch; u = cu; v = cv; }
      const i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * w + i;
      return (sd[q]! * (1 - a) + sd[q + 1]! * a) * (1 - b) + (sd[q + w]! * (1 - a) + sd[q + w + 1]! * a) * b + far;
    },
  };
  shapes.set(key, shape);
  return shape;
};
