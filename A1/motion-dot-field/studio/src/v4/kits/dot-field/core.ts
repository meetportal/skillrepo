/** motion-dot-field, the pure part. A frame is a list of dots; every picture is a Layout; the film is a list of turns from layout to layout.
 *  No React, no memory between frames: the same frame number always gives the same dots. tools/dot_check.ts runs this file too. */
import { chance, clamp, glide, hand, land, lin, mix, settle, soft } from "./ease";
export * from "./ease";
import { layout as setType, startX, Style } from "./type";

/** c is a colour name of `look` or a hex value. h: hole, 0 full dot, 0.8 thin ring. v and c2: a second colour that swells inside, 0 to 1. */
export type Dot = { x: number; y: number; r: number; c?: string; h?: number; c2?: string; v?: number };
export type Layout = { n: number; at: (i: number, f: number) => Dot; gap?: number; name?: string };
export type Source = (x: number, y: number, f: number) => number;
/** sd: distance to the edge in pixels, positive inside. */
export type Shape = { sd: (x: number, y: number) => number; box: [number, number, number, number] };
type Num = number | ((f: number) => number);
const num = (v: Num, f: number) => (typeof v === "number" ? v : v(f));

// ------------------------------------------------------------------ layouts
export const still = (dots: Dot[], gap?: number, name?: string): Layout => ({ n: dots.length, at: (i) => dots[i]!, gap, name });
/** All dots of a layout on a frame. */
export const dotsOf = (l: Layout, f = 0) => Array.from({ length: l.n }, (_, i) => l.at(i, f));

export type GridProps = { cols?: number; rows?: number; gap: number; x?: number; y?: number; dot?: number; kind?: "square" | "offset"; c?: string };
/** A regular field, centred on x, y. Without cols and rows it fills the frame and a little more. `offset` moves every second row by half a gap and closes the rows (honeycomb): the calmer of the two. */
export const grid = ({ gap, x = 540, y = 960, dot = gap * 0.22, kind = "square", c, ...size }: GridProps): Layout => {
  const out: Dot[] = [], dy = kind === "offset" ? gap * 0.8660254 : gap, cols = size.cols ?? Math.ceil(1140 / gap), rows = size.rows ?? Math.ceil(1980 / dy);
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++)
    out.push({ x: x + (k - (cols - 1) / 2 + (kind === "offset" ? (r % 2 ? 0.25 : -0.25) : 0)) * gap, y: y + (r - (rows - 1) / 2) * dy, r: dot, c });
  return still(out, gap, "grid");
};
/** One or more rows of dots round a centre. With `dots` the count is given, without it the gap decides. Dots of neighbouring rows stand in the gaps. */
export const ring = ({ x = 540, y = 820, r, rows = 1, gap, dot = gap * 0.3, c }: { x?: number; y?: number; r: number; rows?: number; gap: number; dot?: number; c?: string }): Layout => {
  const out: Dot[] = [];
  for (let k = 0; k < rows; k++) {
    const q = r + k * gap * 0.92, n = Math.max(1, Math.round((2 * Math.PI * q) / gap));
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + ((i + (k % 2) / 2) / n) * 2 * Math.PI; out.push({ x: x + q * Math.cos(a), y: y + q * Math.sin(a), r: dot, c }); }
  }
  return still(out, gap, "ring");
};
/** A ball as seen from the front, evenly dotted, turning by `turn` radians a second. Dots at the back are smaller. */
export const ball = ({ n, x = 540, y = 820, r, dot = 6, turn = 0.3, back = 0.35, c }: { n: number; x?: number; y?: number; r: number; dot?: number; turn?: number; back?: number; c?: string }): Layout => ({
  n, name: "ball", at: (i, f) => {
    const v = 1 - (2 * (i + 0.5)) / n, s = Math.sqrt(1 - v * v), a = i * 2.39996323 + (f / 30) * turn, z = s * Math.cos(a);
    return { x: x + r * s * Math.sin(a), y: y + r * v, r: dot * mix(back, 1, (z + 1) / 2), c };
  },
});
/** Blocks of dots in columns: queues, carriages, seats, a calendar. x, y is the upper left dot; `cols` dots in a row. */
export const rows = (blocks: { n: number; x: number; y: number; cols: number; gap: number; dot?: number; c?: string; h?: number }[]): Layout =>
  still(blocks.flatMap((b) => Array.from({ length: b.n }, (_, i) => ({ x: b.x + (i % b.cols) * b.gap, y: b.y + Math.floor(i / b.cols) * b.gap, r: b.dot ?? b.gap * 0.32, c: b.c, h: b.h }))), Math.min(...blocks.map((b) => b.gap)), "rows");
/** A loose group, evenly spaced but not regular. `r` follows from n and gap. `loose` 0 is a honeycomb, 0.3 a crowd. */
export const crowd = ({ n, x = 540, y = 820, gap, dot = gap * 0.3, loose = 0.22, seed = 1, wide = 1, c }: { n: number; x?: number; y?: number; gap: number; dot?: number; loose?: number; seed?: number; wide?: number; c?: string }): Layout => {
  const m = Math.ceil(Math.sqrt(n) * 0.8 * Math.max(wide, 1 / wide)) + 3, all: [number, number, number][] = [];
  for (let r = -m; r <= m; r++) for (let k = -m; k <= m; k++) {
    const id = (r + m) * (2 * m + 1) + k + m;
    const px = (k + (r % 2 ? 0.5 : 0) + (chance(id, seed) - 0.5) * 2 * loose) * gap, py = (r * 0.866 + (chance(id, seed + 7) - 0.5) * 2 * loose) * gap;
    all.push([px, py, Math.hypot(px / wide, py * wide)]);
  }
  return still(all.sort((a, b) => a[2] - b[2]).slice(0, n).map(([px, py]) => ({ x: x + px, y: y + py, r: dot, c })), gap, "crowd");
};
/** A leader and an even band of small dots behind it that goes exactly where the leader went: a team, a queue on the move, a train of anything.
 *  head: where the leader is on a frame (x); path: the way as y of x; n rows of `rows` dots follow. The band runs to the left of the head, `back: 1` to the right. */
export const band = ({ head, path, n = 40, rows: k = 3, gap = 23, dot = gap * 0.34, lead = 40, air = 11, back = -1, c }: { head: (f: number) => number; path: (x: number, f: number) => number; n?: number; rows?: number; gap?: number; dot?: number; lead?: Num; air?: number; back?: 1 | -1; c?: string }): Layout => ({
  n: 1 + n * k, gap, name: "band", at: (i, f) => {
    const h = head(f), r = num(lead, f);
    if (i === 0) return { x: h, y: path(h, f), r, c };
    const row = ((i - 1) % k) - (k - 1) / 2, x = h + back * (r + air + gap + (Math.floor((i - 1) / k) + (((i - 1) % k) % 2 ? 0 : 0.5)) * gap * 1.05);
    return { x, y: path(x, f) + row * gap * 0.9, r: dot, c };
  },
});
/** One, a gap, one: from `head` a dot leaves every `beat` frames and goes on alone at `pace` pixels a frame, for `run` pixels. at: the first leaves; until: none leaves after this frame.
 *  Patience, a dose, a drip. With a negative pace they come in. Sound: a tick on at + n * beat. */
export const release = ({ head, y, at, until = 1e9, beat = 25, pace = 5.2, run = 1100, dot = 13, c }: { head: (f: number) => number; y: number | ((x: number, f: number) => number); at: number; until?: number; beat?: number; pace?: number; run?: number; dot?: Num; c?: string }): Layout => {
  const n = Math.ceil(run / Math.abs(pace * beat)) + 1;
  return { n, gap: Math.abs(pace * beat), name: "release", at: (i, f) => {
    const born = at + (Math.floor((f - at) / beat) - i) * beat, on = born >= at && born <= until, x = on ? head(born) + pace * (f - born) : head(f);
    return { x, y: typeof y === "number" ? y : y(x, f), r: on && Math.abs(x - head(born)) < run ? num(dot, f) * lin(f, born, born + 5) : 0, c };
  } };
};
/** Several layouts as one. */
export const join = (...ls: Layout[]): Layout => {
  const from: [Layout, number][] = ls.flatMap((l) => Array.from({ length: l.n }, (_, i) => [l, i] as [Layout, number]));
  return { n: from.length, gap: Math.min(...ls.map((l) => l.gap ?? 1e9)), name: "join", at: (i, f) => from[i]![0].at(from[i]![1], f) };
};
/** Your own motion of a layout, a pure function of dot, index and frame. */
export const live = (l: Layout, fn: (d: Dot, i: number, f: number) => Dot): Layout => ({ ...l, at: (i, f) => fn(l.at(i, f), i, f) });
/** Move, scale or colour a whole layout; x and y may depend on the frame. */
export const placed = (l: Layout, p: { x?: Num; y?: Num; scale?: Num; about?: [number, number]; c?: string; dot?: Num }): Layout => {
  const [ax, ay] = p.about ?? [540, 820];
  return { ...l, at: (i, f) => { const d = l.at(i, f), s = num(p.scale ?? 1, f); return { ...d, x: ax + (d.x - ax) * s + num(p.x ?? 0, f), y: ay + (d.y - ay) * s + num(p.y ?? 0, f), r: p.dot === undefined ? d.r * s : num(p.dot, f), c: p.c ?? d.c }; } };
};
/** Only the dots of a layout that lie in a shape (or outside it). */
export const keep = (l: Layout, s: Shape, out = false): Layout => still(dotsOf(l).filter((d) => s.sd(d.x, d.y) >= 0 !== out), l.gap, l.name);

// ------------------------------------------------------------------ shapes
export const disc = (x: number, y: number, r: number): Shape => ({ sd: (a, b) => r - Math.hypot(a - x, b - y), box: [x - r, y - r, x + r, y + r] });
/** A box with corner radius r, centred on x, y. */
export const box = (x: number, y: number, w: number, h: number, r = 0): Shape => ({
  sd: (a, b) => { const p = Math.abs(a - x) - w / 2 + r, q = Math.abs(b - y) - h / 2 + r; return r - Math.hypot(Math.max(p, 0), Math.max(q, 0)) - Math.min(Math.max(p, q), 0); },
  box: [x - w / 2, y - h / 2, x + w / 2, y + h / 2],
});
export const pill = (x: number, y: number, w: number, h: number) => box(x, y, w, h, Math.min(w, h) / 2);
export const union = (...s: Shape[]): Shape => ({ sd: (a, b) => Math.max(...s.map((q) => q.sd(a, b))), box: [Math.min(...s.map((q) => q.box[0])), Math.min(...s.map((q) => q.box[1])), Math.max(...s.map((q) => q.box[2])), Math.max(...s.map((q) => q.box[3]))] });
export const minus = (a: Shape, b: Shape): Shape => ({ sd: (x, y) => Math.min(a.sd(x, y), -b.sd(x, y)), box: a.box });
/** A closed outline of points, for example a hill, an arrow of your own, a leaf. */
export const polygon = (pts: [number, number][]): Shape => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], sd: (x, y) => {
    let best = Infinity, inside = false;
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length]!, t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1));
      best = Math.min(best, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)));
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    });
    return inside ? best : -best;
  } };
};

export type Lettering = Omit<Style, "size"> & { x?: number; y?: number; width?: number; size?: number; align?: "c" | "l" | "r" };
/** Size, left edge and baseline of a word. y is the optical middle: of the capitals, or of the small letters when there are no tall ones. */
export const setWord = (text: string, p: Lettering) => {
  const base: Style = { size: 100, wght: 800, track: 0, font: p.font, wdth: p.wdth, pairs: p.pairs, ...(p.wght ? { wght: p.wght } : {}), ...(p.track !== undefined ? { track: p.track } : {}) };
  const l0 = setType(text, base), size = p.size ?? (100 * (p.width ?? 860)) / (l0.x1 - l0.x0);
  const style = { ...base, size }, l = setType(text, style), tall = /[A-Z0-9bdfhklt]/.test(text);
  return { style, line: l, x: startX(l, p.x ?? 540, p.align ?? "c"), y: (p.y ?? 820) + (tall ? l.cap : l.xh) / 2 };
};
const shapes = new Map<string, Shape>();
/** A word as a shape, for inside(), shapeSource() or keep(). Letters that overlap in the font are joined. */
export const wordShape = (text: string, p: Lettering = {}): Shape => {
  const key = text + JSON.stringify(p), hit = shapes.get(key);
  if (hit) return hit;
  const { line, x: ox, y: oy, style } = setWord(text, p), px = clamp(style.size / 200, 0.75, 2.5), pad = 24;
  const x0 = ox + line.x0 - pad, y0 = oy + line.top - pad, w = Math.ceil((line.x1 - line.x0 + 2 * pad) / px), h = Math.ceil((line.bottom - line.top + 2 * pad) / px);
  const wind = new Int16Array(w * h);
  for (const g of line.glyphs) for (const c of flatten(g.d)) c.forEach(([ax, ay], i) => {
    const [bx, by] = c[(i + 1) % c.length]!, dir = by > ay ? 1 : -1;
    const X = ox + g.x - x0, Y = oy - y0, ya = Math.min(ay, by) + Y, yb = Math.max(ay, by) + Y;
    for (let r = Math.max(0, Math.ceil(ya / px - 0.5)); (r + 0.5) * px < yb && r < h; r++) {
      const cx = X + ax + ((bx - ax) * ((r + 0.5) * px - Y - ay)) / (by - ay);
      const k = Math.max(0, Math.ceil(cx / px - 0.5));
      if (k < w) wind[r * w + k] = wind[r * w + k]! + dir;
    }
  });
  const on = new Uint8Array(w * h);
  for (let r = 0; r < h; r++) for (let k = 0, s = 0; k < w; k++) { s += wind[r * w + k]!; on[r * w + k] = s ? 1 : 0; }
  const din = edt(on, w, h, 0), dout = edt(on, w, h, 1), d = new Float32Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = (on[i] ? Math.sqrt(din[i]!) - 0.5 : 0.5 - Math.sqrt(dout[i]!)) * px;
  const s: Shape = { box: [x0 + pad, y0 + pad, x0 + w * px - pad, y0 + h * px - pad], sd: (x, y) => {
    const a = (x - x0) / px - 0.5, b = (y - y0) / px - 0.5;
    if (a < 0 || b < 0 || a >= w - 1 || b >= h - 1) return -999;
    const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = j * w + i;
    return (d[k]! * (1 - u) + d[k + 1]! * u) * (1 - v) + (d[k + w]! * (1 - u) + d[k + w + 1]! * u) * v;
  } };
  shapes.set(key, s);
  return s;
};
/** The round part of a letter that stands alone: the dot of an i or j, a full stop. index counts in the text. Lets a followed dot take that place; draw the word without it: keep(word(..), disc(x, y, r + 6), true). */
export const letterDot = (text: string, index: number, p: Lettering) => {
  const { line, x: ox, y: oy } = setWord(text, p), g = line.glyphs.find((q) => q.i === index);
  if (!g || !/[ij.:!?,]/.test(g.ch)) throw new Error(`letter ${index} of "${text}" is "${text[index] ?? ""}", it has no dot: count from 0`);
  const c = flatten(g.d).map((q) => ({ x0: Math.min(...q.map((v) => v[0])), x1: Math.max(...q.map((v) => v[0])), y0: Math.min(...q.map((v) => v[1])), y1: Math.max(...q.map((v) => v[1])) })).sort((a, b) => a.y0 - b.y0)[0]!;
  return { x: ox + g.x + (c.x0 + c.x1) / 2, y: oy + (c.y0 + c.y1) / 2, r: (c.x1 - c.x0) / 2 };
};
/** The box of one letter as it stands on the screen: { x0, y0, x1, y1 }. For a dot that stands on it or passes behind it. */
export const letterBox = (text: string, index: number, p: Lettering) => {
  const { line, x, y } = setWord(text, p), g = line.glyphs.find((q) => q.i === index);
  if (!g) throw new Error(`no letter ${index} in "${text}": count from 0`);
  return { x0: x + g.x0, y0: y + g.y0, x1: x + g.x1, y1: y + g.y1 };
};
/** The closed inside of a letter such as a, p, o, e, d: its middle and the largest circle in it. */
export const counterOf = (text: string, index: number, p: Lettering) => {
  const { line, x: ox, y: oy } = setWord(text, p), g = line.glyphs.find((q) => q.i === index), s = wordShape(text, p);
  if (!g) throw new Error(`no letter ${index} in "${text}"`);
  const n = 64, w = (g.x1 - g.x0) / n, h = (line.bottom - line.top) / n, at = (i: number, j: number): [number, number] => [ox + g.x0 + (i + 0.5) * w, oy + line.top + (j + 0.5) * h];
  const open = new Uint8Array(n * n), stack: number[] = [];
  const go = (i: number, j: number) => { if (i < 0 || j < 0 || i >= n || j >= n || open[j * n + i] || s.sd(...at(i, j)) > 0) return; open[j * n + i] = 1; stack.push(j * n + i); };
  for (let k = 0; k < n; k++) { go(k, 0); go(k, n - 1); go(0, k); go(n - 1, k); }
  while (stack.length) { const q = stack.pop()!, i = q % n, j = (q - i) / n; go(i + 1, j); go(i - 1, j); go(i, j + 1); go(i, j - 1); }
  let best = { x: 0, y: 0, r: 0 };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const [x, y] = at(i, j), d = -s.sd(x, y); if (!open[j * n + i] && d > best.r) best = { x, y, r: d }; }
  if (!best.r) throw new Error(`the ${g.ch} has no closed inside`);
  return best;
};
const flatten = (d: string): [number, number][][] => {
  const out: [number, number][][] = [];
  let c: [number, number][] = [], x = 0, y = 0;
  for (const m of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const v = m[2]!.trim().split(/[\s,]+/).map(Number);
    if (m[1] === "M") { c = [[v[0]!, v[1]!]]; out.push(c); }
    else if (m[1] === "L") c.push([v[0]!, v[1]!]);
    else if (m[1] !== "Z") for (let i = 1; i <= 8; i++) {
      const t = i / 8, q = 1 - t;
      c.push(m[1] === "Q" ? [q * q * x + 2 * q * t * v[0]! + t * t * v[2]!, q * q * y + 2 * q * t * v[1]! + t * t * v[3]!]
        : [q ** 3 * x + 3 * q * q * t * v[0]! + 3 * q * t * t * v[2]! + t ** 3 * v[4]!, q ** 3 * y + 3 * q * q * t * v[1]! + 3 * q * t * t * v[3]! + t ** 3 * v[5]!]);
    }
    if (m[1] !== "Z") { x = v[v.length - 2]!; y = v[v.length - 1]!; }
  }
  return out;
};
/** Squared distance of every cell to the nearest cell whose value is `to`. */
const edt = (on: Uint8Array, w: number, h: number, to: number) => {
  const g = new Float64Array(w * h).map((_, i) => (on[i] === to ? 0 : 1e12)), n = Math.max(w, h);
  const line = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  const pass = (off: number, step: number, len: number) => {
    for (let i = 0; i < len; i++) line[i] = g[off + i * step]!;
    let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < len; q++) {
      let s = 0;
      for (;;) { const p = v[k]!; s = (line[q]! + q * q - line[p]! - p * p) / (2 * q - 2 * p); if (s <= z[k]! && k > 0) k--; else break; }
      if (s <= z[k]!) { v[0] = q; z[0] = -1e20; z[1] = 1e20; k = 0; } else { k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    }
    k = 0;
    for (let q = 0; q < len; q++) { while (z[k + 1]! < q) k++; g[off + q * step] = (q - v[k]!) ** 2 + line[v[k]!]!; }
  };
  for (let x = 0; x < w; x++) pass(x, w, h);
  for (let y = 0; y < h; y++) pass(y * w, 1, w);
  return g;
};

/** way "rough" leaves out the evening, for counting. Dots on the edge of a shape, on every corner, and evenly inside it: clean edges with few dots. `dot` is the radius, `gap` the distance of two dots. */
export const inside = (s: Shape, { gap, dot = gap * 0.42, c, way = "edge" }: { gap: number; dot?: number; c?: string; way?: "edge" | "grid" | "rough" }): Layout => {
  const [x0, y0, x1, y1] = s.box, out: Dot[] = [], cell = gap, bins = new Map<number, Dot[]>();
  const bin = (x: number, y: number) => Math.floor((x - x0) / cell + 9) * 4096 + Math.floor((y - y0) / cell + 9);
  const free = (x: number, y: number, d: number) => {
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of bins.get(bin(x + a * cell, y + b * cell)) ?? []) if (Math.hypot(q.x - x, q.y - y) < d) return false;
    return true;
  };
  const put = (x: number, y: number) => { const d = { x, y, r: dot, c }; out.push(d); const k = bin(x, y), l = bins.get(k); if (l) l.push(d); else bins.set(k, [d]); };
  if (way === "grid") {
    const g = gap * 0.866;
    for (let r = 0, y = y0 + dot; y <= y1; r++, y = y0 + dot + r * g) for (let x = x0 + dot + (r % 2 ? gap / 2 : 0); x <= x1; x += gap) if (s.sd(x, y) >= dot * 0.8) put(x, y);
    return still(out, gap, "inside");
  }
  // the edge: a dot on every corner, the rest evenly between
  for (const line of contours(s, dot * 0.9, Math.min(gap / 3, 4))) {
    const at = [0];
    for (let i = 1; i < line.length; i++) at.push(at[i - 1]! + Math.hypot(line[i]![0] - line[i - 1]![0], line[i]![1] - line[i - 1]![1]));
    const len = at[at.length - 1]!, on = (t: number): [number, number] => { const q = ((t % len) + len) % len; let j = 0; while (j < at.length - 2 && at[j + 1]! < q) j++; const u = (q - at[j]!) / (at[j + 1]! - at[j]! || 1); return [mix(line[j]![0], line[j + 1]![0], u), mix(line[j]![1], line[j + 1]![1], u)]; };
    const m = Math.max(8, Math.round(len / (gap / 6))), w = gap * 0.45, bend = Array.from({ length: m }, (_, i) => { const t = (i / m) * len, [px, py] = on(t - w), [qx, qy] = on(t), [rx, ry] = on(t + w); return Math.abs(Math.atan2((qx - px) * (ry - qy) - (qy - py) * (rx - qx), (qx - px) * (rx - qx) + (qy - py) * (ry - qy))); });
    const corners = bend.map((v, i) => [v, i] as const).filter(([v, i]) => v > 0.75 && [-3, -2, -1, 1, 2, 3].every((d) => { const q = bend[(i + d + m) % m]!; return d < 0 ? q < v : q <= v; })).map(([, i]) => (i / m) * len);
    if (!corners.length) corners.push(0);
    corners.forEach((c0, k) => { const span = (k + 1 < corners.length ? corners[k + 1]! : corners[0]! + len) - c0, n = Math.max(1, Math.round(span / gap)); for (let i = 0; i < n; i++) { const [x, y] = on(c0 + (i / n) * span); if (free(x, y, gap * 0.74)) put(x, y); } });
  }
  // the inside: filled, then pushed apart until every dot has the same room, so that no seams run through the strokes
  const fixed = out.length, step = gap / 4, sx: number[] = [], sy: number[] = [];
  for (let y = y0 + step / 2; y < y1; y += step) for (let x = x0 + step / 2; x < x1; x += step) if (s.sd(x, y) > 0) { sx.push(x); sy.push(y); }
  const hole = () => { for (let i = 0; i < sx.length; i++) if (s.sd(sx[i]!, sy[i]!) >= dot * 0.9 && free(sx[i]!, sy[i]!, gap * 0.8)) put(sx[i]!, sy[i]!); };
  const rebin = () => { bins.clear(); for (const d of out) { const k = bin(d.x, d.y), l = bins.get(k); if (l) l.push(d); else bins.set(k, [d]); } };
  hole();
  for (let round = 0; round < (way === "rough" ? 0 : 3); round++) {
    for (let it = 0; it < 14; it++) {
      const id = new Map(out.map((d, i) => [d, i])), ax = new Float64Array(out.length), ay = new Float64Array(out.length), an = new Float64Array(out.length);
      for (let i = 0; i < sx.length; i++) {
        const x = sx[i]!, y = sy[i]!; let best = Infinity, d0: Dot | undefined;
        for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) for (const d of bins.get(bin(x + p * cell, y + q * cell)) ?? []) { const e = (d.x - x) ** 2 + (d.y - y) ** 2; if (e < best) { best = e; d0 = d; } }
        if (d0) { const k = id.get(d0)!; ax[k]! += x; ay[k]! += y; an[k]! += 1; }
      }
      for (let k = fixed; k < out.length; k++) if (an[k]) { const d = out[k]!, x = ax[k]! / an[k]!, y = ay[k]! / an[k]!; if (s.sd(x, y) >= dot * 0.9) { d.x = x; d.y = y; } }
      rebin();
    }
    if (round < 2) { // too close: one goes; too wide: one comes
      for (let k = out.length - 1; k >= fixed; k--) { const d = out[k]!, l = bins.get(bin(d.x, d.y))!; l.splice(l.indexOf(d), 1); if (free(d.x, d.y, gap * 0.78)) l.push(d); else out.splice(k, 1); }
      hole();
    }
  }
  return still(out, gap, "inside");
};
/** Closed lines on which sd equals `level`, each started at its sharpest corner. */
const contours = (s: Shape, level: number, step: number) => {
  const [bx, by, ex, ey] = s.box, x0 = bx - step * 2, y0 = by - step * 2, w = Math.ceil((ex - x0) / step) + 3, h = Math.ceil((ey - y0) / step) + 3;
  const v = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) v[j * w + i] = s.sd(x0 + i * step, y0 + j * step) - level;
  const next = new Map<number, number>(), pt = new Map<number, [number, number]>();
  const cut = (i: number, j: number, down: boolean) => { // a point on the edge from (i, j) to the right or down
    const id = (j * w + i) * 2 + (down ? 1 : 0), a = v[j * w + i]!, b = v[(down ? j + 1 : j) * w + (down ? i : i + 1)]!, t = a / (a - b);
    if (!pt.has(id)) pt.set(id, [x0 + (i + (down ? 0 : t)) * step, y0 + (j + (down ? t : 0)) * step]);
    return id;
  };
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
    const a = v[j * w + i]! > 0, b = v[j * w + i + 1]! > 0, c = v[(j + 1) * w + i + 1]! > 0, d = v[(j + 1) * w + i]! > 0;
    if (a === b && b === c && c === d) continue;
    // go round the cell; the line enters where in turns to out and leaves where out turns to in
    const e: [boolean, boolean, () => number][] = [[a, b, () => cut(i, j, false)], [b, c, () => cut(i + 1, j, true)], [c, d, () => cut(i, j + 1, false)], [d, a, () => cut(i, j, true)]];
    const go = e.filter((q) => q[0] && !q[1]).map((q) => q[2]()), come = e.filter((q) => !q[0] && q[1]).map((q) => q[2]());
    go.forEach((g, k) => next.set(g, come[k]!));
  }
  const lines: [number, number][][] = [], seen = new Set<number>();
  for (const start of next.keys()) {
    if (seen.has(start)) continue;
    const line: [number, number][] = [];
    for (let p: number | undefined = start; p !== undefined && !seen.has(p); p = next.get(p)) { seen.add(p); line.push(pt.get(p)!); }
    if (line.length < 4) continue;
    const m = line.length, k = Math.min(3, Math.floor(m / 4));
    let best = 0, sharp = -1;
    for (let i = 0; i < m; i++) {
      const p = line[(i - k + m) % m]!, q = line[i]!, r = line[(i + k) % m]!, t = Math.abs(Math.atan2((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]), (q[0] - p[0]) * (r[0] - q[0]) + (q[1] - p[1]) * (r[1] - q[1])));
      if (t > sharp + 0.05) { sharp = t; best = i; }
    }
    const turned = [...line.slice(best), ...line.slice(0, best)];
    lines.push([...turned, turned[0]!]);
  }
  return lines;
};
const letters = new Map<string, Dot[]>();
/** One letter with its baseline at 0, 0: the same letter always gets the same dots. */
const letterDots = (ch: string, style: Style, gap: number, dot: number, rough = false) => {
  const key = (rough ? "~" : "") + ch + JSON.stringify(style) + gap + "/" + dot, hit = letters.get(key);
  if (hit) return hit;
  const own = setWord(ch, { ...style, x: 0, y: 0, align: "l" }), g = own.line.glyphs[0]!;
  const list = dotsOf(inside(wordShape(ch, { ...style, x: 0, y: 0, align: "l" }), { gap, dot, way: rough ? "rough" : "edge" })).map((d) => ({ ...d, x: d.x + g.x0, y: d.y - own.y }));
  letters.set(key, list);
  return list;
};
/** A word made of dots that follow its outline. Give `width` (or `size`) and `gap`; or `dots`, and the gap is found that uses about that many; or `strokes`, the number of rows in an upright stroke (3 or 4): the cleanest letters for a name. */
export const word = (text: string, p: Lettering & { gap?: number; dots?: number; strokes?: number; dot?: number; c?: string; fill?: number }): Layout => {
  const { gap, dots, strokes, dot, c, fill = 0.43, ...set } = p, w = setWord(text, set);
  const make = (q: number, rough = false) => still(w.line.glyphs.flatMap((l) => letterDots(l.ch, w.style, q, dot ?? q * fill, rough).map((d) => ({ ...d, x: d.x + w.x + l.x, y: d.y + w.y, c }))), q);
  let g = gap ?? 12;
  if (!gap && strokes) { const l = setType("l", w.style); let m = 0; const q = wordShape("l", { ...w.style, x: 0, y: 0, align: "c" }); for (let x = -l.x1; x < l.x1; x += 0.25) m = Math.max(m, q.sd(x, 0)); g = (2 * m) / (1.8 * fill + (strokes - 1) * 0.9); }
  if (!gap && !strokes && dots) {
    for (let lo = 6, hi = 60, k = 0; k < 8; k++) { g = (lo + hi) / 2; if (make(g, true).n > dots) lo = g; else hi = g; if (k === 7) g = hi; }
    for (let k = 0; k < 6 && make(g).n > dots; k++) g *= 1.01;
  }
  return { ...make(g), name: `word ${text}` };
};

// ------------------------------------------------------------------ sources: what makes the dots of a still grid swell
/** Soft on both sides of the edge of a shape: a dot half inside is half as large, so letters read on a coarse grid. `soft` in pixels, about one gap. */
export const shapeSource = (s: Shape, soft_ = 16): Source => (x, y) => clamp(0.5 + s.sd(x, y) / soft_);
export const textSource = (text: string, p: Lettering & { soft?: number }): Source => { const { soft: q, ...set } = p; return shapeSource(wordShape(text, set), q ?? 16); };
/** A swell that travels. `length` in pixels, `period` in frames; angle in degrees, 0 to the right. Slow and long: 500 px, 90 frames. */
export const waveSource = ({ angle = 0, length = 520, period = 90, low = 0, high = 1 }: { angle?: number; length?: number; period?: number; low?: number; high?: number }): Source => {
  const a = (angle * Math.PI) / 180;
  return (x, y, f) => mix(low, high, 0.5 + 0.5 * Math.sin(((x * Math.cos(a) + y * Math.sin(a)) / length - f / period) * 2 * Math.PI));
};
/** A round light with a soft edge; x, y, r may be functions of the frame. */
export const lightSource = ({ x, y, r, soft: q = 90 }: { x: Num; y: Num; r: Num; soft?: number }): Source => (a, b, f) => { const t = clamp((num(r, f) - Math.hypot(a - num(x, f), b - num(y, f))) / q + 0.5); return t * t * (3 - 2 * t); };
/** A front that crosses the frame once: 0 before it, 1 behind it. angle 0 runs to the right, 90 down. */
export const sweep = ({ at, len = 20, angle = 0, soft: q = 160 }: { at: number; len?: number; angle?: number; soft?: number }): Source => {
  const a = (angle * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), ends = [0, 1080].flatMap((x) => [0, 1920].map((y) => x * ux + y * uy)), lo = Math.min(...ends) - q, hi = Math.max(...ends) + q;
  return (x, y, f) => { const t = clamp((mix(lo, hi, lin(f, at, at + len)) - x * ux - y * uy) / q + 0.5); return t * t * (3 - 2 * t); };
};
/** A ring that runs out from a point once: a knock, an answer. Strength fades with the way. */
export const ripple = ({ at, x, y, speed = 26, width = 130, reach = 1100 }: { at: number; x: number; y: number; speed?: number; width?: number; reach?: number }): Source => (a, b, f) => {
  if (f <= at) return 0;
  const d = Math.hypot(a - x, b - y), q = (f - at) * speed, t = clamp(1 - Math.abs(d - q) / width);
  return t * t * (3 - 2 * t) * clamp(1 - q / reach);
};
export const most = (...s: Source[]): Source => (x, y, f) => Math.max(...s.map((q) => q(x, y, f)));
export const times = (...s: Source[]): Source => (x, y, f) => s.reduce((p, q) => p * q(x, y, f), 1);
export const flip = (s: Source): Source => (x, y, f) => 1 - s(x, y, f);
export const scaled = (s: Source, k: Num): Source => (x, y, f) => s(x, y, f) * num(k, f);
/** One source takes over from another. With `by`, a source such as sweep(), the change travels instead of happening everywhere at once. */
export const turnTo = (a: Source, b: Source, at: number, len = 16, by?: Source): Source => (x, y, f) => mix(a(x, y, f), b(x, y, f), by ? by(x, y, f) : hand(f, at, at + len));

/** The dots of a layout change size, and if wanted colour or filling, by a source. on: above this value the colour `c` swells inside; ring: empty rings that fill. */
export const swell = (l: Layout, s: Source, p: { min?: number; max: number; c?: string; on?: Source; ring?: number }): Layout => ({
  ...l, at: (i, f) => {
    const d = l.at(i, f), v = clamp(s(d.x, d.y, f)), r = mix(p.min ?? d.r, p.max, v);
    if (p.ring !== undefined) return { ...d, r: p.max, h: p.ring * (1 - v), ...(p.c && p.on ? { c2: p.c, v: clamp(p.on(d.x, d.y, f)) } : {}) };
    return { ...d, r, ...(p.c ? { c2: p.c, v: p.on ? clamp(p.on(d.x, d.y, f)) : v } : {}) };
  },
});

// ------------------------------------------------------------------ the film
export type Curve = "glide" | "soft" | "hand" | "settle" | "land";
export const curveAt = (c: Curve, t: number) => (c === "hand" ? hand(t, 0, 1) : c === "soft" ? soft(t * 14, 0, 14) : c === "glide" ? glide(t * 22, 0, 22) : c === "land" ? land(t * 12, 0, 12) : settle(t * 22, 0, 22));
export type Order = "all" | "left" | "right" | "up" | "down" | "out" | "in" | "chance" | ((d: Dot, i: number) => number);
/** at: first dot leaves. len: way of one dot; 0 is a cut, for the frame on which a flood becomes the ground (same frame as in `looks`). spread: frames between first and last departure. bend: how far the way bows, as a share of its length.
 *  own: dots keep their number instead of taking the shortest way (only for layouts whose dots mean the same thing, such as two grids of one size).
 *  under: dots do not travel, they sink into the ground where they are and come up in the new place. For a word that gives way to a field. A function says it for some of the dots, by their new place. */
export type Turn = { at: number; to: Layout; len?: number; spread?: number; order?: Order; bend?: number; curve?: Curve; about?: [number, number]; own?: boolean; under?: boolean | ((to: Dot) => boolean) };
export type StarKey = { at: number; len?: number; curve?: Curve; bend?: number; x?: number; y?: number; r?: number; c?: string; h?: number; home?: boolean; to?: (f: number) => Partial<Dot> };
/** One dot that is followed. near: the dot of `start` nearest to this point. It belongs to the mass until its first key, and again after a key with home: true. twin: the mass keeps a dot in its place, so that a dense field shows no hole. */
export type Star = { near?: [number, number]; i?: number; keys: StarKey[]; twin?: boolean };
/** Small smooth type. y is the baseline. in: one frame for the whole line, or a list with one for each word. out at film.frames or later: stands to the last frame. cut: stands from its first frame. set: may leave the safe area. over: dots may pass behind it. last: frame of its last spoken word. */
export type Say = { say: string; in: number | number[]; out: number; x?: number; y: number; size: number; align?: "c" | "l" | "r"; wght?: number; color?: string; track?: number; last?: number; cut?: boolean; set?: boolean; over?: boolean };
/** What must be readable in the dots, for the check: the word, its lettering, and the frames from which and until which it stands. ink "ground": the word is what the dots leave open. intact: up to this frame its letters are whole, when something happens to them later. */
export type Read = { word: string; p: Lettering; from: number; to: number; ink?: "dot" | "ground"; last?: number; intact?: number };
export type Look = { ground: string; dot: string; accent: string; [name: string]: string };
export type Film = {
  id: string; frames: number; rest_from: number; face: string; look: Look; dots: number; start: Layout; turns: Turn[];
  star?: Star[]; looks?: { at: number; look: Look }[]; lens?: { at: number; v: [number, number, number]; len?: number; curve?: Curve }[];
  says?: Say[]; reads?: Read[]; last?: (d: Dot, i: number, f: number) => Dot;
  bed?: unknown[]; sounds?: { f: number; s: string; [k: string]: unknown }[]; fx_db?: number; bed_db?: number;
};

/** A layout with exactly n dots. Too few: some stand exactly under others, spread evenly over the picture. Too many is an error. */
export const fit = (l: Layout, n: number): Layout => {
  if (l.n > n) throw new Error(`${l.name ?? "layout"} has ${l.n} dots, the film ${n}: raise film.dots or the gap`);
  if (l.n === n) return l;
  const more = n - l.n;
  return { ...l, n, at: (i, f) => l.at(i < l.n ? i : Math.floor(((i - l.n + 0.5) * l.n) / more) % l.n, f) };
};
/** For every dot of a its place in b (equal count). Dots whose place is wanted again stay. For the others both sets are halved again and again along the longer side, then neighbours swap while that shortens the ways. Ways stay short and do not cross. */
export const assign = (a: Dot[], b: Dot[]): Int32Array => {
  const n = a.length, to = new Int32Array(n), key = (d: Dot) => `${Math.round(d.x)},${Math.round(d.y)}`;
  // a place that is there before and after keeps its dot: what need not move stays
  const here = new Map<string, number[]>(), rest: number[] = [], done_ = new Uint8Array(n);
  a.forEach((d, i) => { const l = here.get(key(d)); if (l) l.push(i); else here.set(key(d), [i]); });
  b.forEach((d, j) => { const i = here.get(key(d))?.pop(); if (i === undefined) rest.push(j); else { to[i] = j; done_[i] = 1; } });
  const ia = Int32Array.from(a.keys()).filter((i) => !done_[i]), ib = Int32Array.from(rest);
  const span = (d: Dot[], ix: Int32Array, k: "x" | "y") => { let lo = Infinity, hi = -Infinity; for (const i of ix) { lo = Math.min(lo, d[i]![k]); hi = Math.max(hi, d[i]![k]); } return hi - lo; };
  const cut = (p: Int32Array, q: Int32Array) => {
    if (p.length === 1) { to[p[0]!] = q[0]!; return; }
    const k = span(a, p, "x") + span(b, q, "x") >= span(a, p, "y") + span(b, q, "y") ? "x" : "y", o = k === "x" ? "y" : "x";
    p.sort((i, j) => a[i]![k] - a[j]![k] || a[i]![o] - a[j]![o] || i - j); q.sort((i, j) => b[i]![k] - b[j]![k] || b[i]![o] - b[j]![o] || i - j);
    const m = p.length >> 1;
    cut(p.slice(0, m), q.slice(0, m)); cut(p.slice(m), q.slice(m));
  };
  if (ia.length) cut(ia, ib);
  const cost = (i: number, j: number) => (a[i]!.x - b[j]!.x) ** 2 + (a[i]!.y - b[j]!.y) ** 2;
  const near = neighbours(a, 10);
  for (let pass = 0; pass < 8; pass++) {
    let done = 0;
    for (let i = 0; i < n; i++) if (!done_[i]) for (const j of near[i]!) {
      if (!done_[j] && cost(i, to[j]!) + cost(j, to[i]!) < cost(i, to[i]!) + cost(j, to[j]!) - 1e-6) { const t = to[i]!; to[i] = to[j]!; to[j] = t; done++; }
    }
    if (!done) break;
  }
  return to;
};
const neighbours = (a: Dot[], k: number): number[][] => {
  const xs = a.map((d) => d.x), ys = a.map((d) => d.y), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 || 1, h = Math.max(...ys) - y0 || 1;
  const cell = Math.sqrt((w * h * 3) / Math.max(1, a.length)) || 1, bins = new Map<string, number[]>(), key = (x: number, y: number) => `${Math.floor((x - x0) / cell)},${Math.floor((y - y0) / cell)}`;
  a.forEach((d, i) => { const q = key(d.x, d.y); const l = bins.get(q); if (l) l.push(i); else bins.set(q, [i]); });
  return a.map((d, i) => {
    const c: number[] = [];
    for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) for (const j of bins.get(key(d.x + p * cell, d.y + q * cell)) ?? []) if (j > i) c.push(j);
    return c.sort((m, o) => (a[m]!.x - d.x) ** 2 + (a[m]!.y - d.y) ** 2 - (a[o]!.x - d.x) ** 2 - (a[o]!.y - d.y) ** 2).slice(0, k);
  });
};

type Step = { turn: Turn; layout: Layout; place: Int32Array; wait: Float32Array; rise?: Float32Array; sink?: Uint8Array; end: number };
type Plan = { first: Layout; steps: Step[]; stars: number[] };
const plans = new WeakMap<Film, Plan>();
const planOf = (film: Film): Plan => {
  const hit = plans.get(film);
  if (hit) return hit;
  const first = fit(film.start, film.dots), plan: Plan = { first, steps: [], stars: [] };
  plans.set(film, plan);
  for (const turn of film.turns) {
    const layout = fit(turn.to, film.dots), len = turn.len ?? 24, spread = len === 0 ? 0 : turn.spread ?? 10, from = massAt(plan, turn.at, film.dots), end = turn.at + len + spread;
    const place = turn.own ? Int32Array.from({ length: film.dots }, (_, i) => i) : assign(from, dotsOf(layout, end));
    const o = turn.order ?? "out", [cx, cy] = turn.about ?? [540, 820];
    const measure = (list: Dot[]) => list.map((d, i) => typeof o === "function" ? o(d, i) : o === "left" ? d.x : o === "right" ? -d.x : o === "up" ? -d.y : o === "down" ? d.y : o === "out" ? Math.hypot(d.x - cx, d.y - cy) : o === "in" ? -Math.hypot(d.x - cx, d.y - cy) : o === "chance" ? chance(i, 5) : 0);
    const key = measure(from), there = turn.under ? Array.from(place, (q) => layout.at(q, end)) : [], goal = measure(there), under = turn.under;
    const sink = Uint8Array.from(there, (d) => (typeof under === "function" ? (under(d) ? 1 : 0) : 1));
    let lo = Infinity, hi = -Infinity;
    for (const k of [...key, ...goal]) { lo = Math.min(lo, k); hi = Math.max(hi, k); }
    const wait = (k: number) => (hi > lo ? ((k - lo) / (hi - lo)) * spread : 0);
    const rise = under ? Float32Array.from(goal, wait) : undefined;
    plan.steps.push({ turn, layout, place, end, rise, sink, wait: Float32Array.from(key, (k, i) => (rise && sink[i] ? Math.min(wait(k), rise[i]!) : wait(k))) });
  }
  plan.stars = (film.star ?? []).map((s) => {
    if (s.i !== undefined) return s.i;
    const f = s.keys[0]?.at ?? 0, all = massAt(plan, f, film.dots), [x, y] = s.near ?? [540, 820];
    return all.reduce((best, d, i) => (Math.hypot(d.x - x, d.y - y) < Math.hypot(all[best]!.x - x, all[best]!.y - y) ? i : best), 0);
  });
  return plan;
};
const plainly = (d: Dot): Dot => (d.c2 && (d.v ?? 0) >= 0.99 ? { ...d, c: d.c2, c2: undefined, v: undefined } : d); // a dot whose second colour has filled it simply has that colour
export const mixDot = (from: Dot, to: Dot, t: number): Dot => {
  if (t <= 0) return from;
  if (t >= 1) return to;
  const a = plainly(from), b = plainly(to);
  const d: Dot = { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), r: Math.max(0, mix(a.r, b.r, t)), c: a.c, h: mix(a.h ?? 0, b.h ?? 0, t) };
  if ((a.c ?? "dot") !== (b.c ?? "dot")) { d.c2 = b.c ?? "dot"; d.v = t; }
  else if (a.c2 || b.c2) { d.c2 = b.c2 ?? a.c2; d.v = mix(a.c2 === d.c2 ? a.v ?? 0 : 0, b.c2 === d.c2 ? b.v ?? 0 : 0, t); }
  return d;
};
const massAt = (plan: Plan, f: number, n: number): Dot[] => {
  let from = -1;
  plan.steps.forEach((s, k) => { if (f >= s.end) from = k; });
  const out: Dot[] = new Array(n), base = from < 0 ? null : plan.steps[from]!, more = plan.steps.slice(from + 1).filter((s) => f >= s.turn.at);
  for (let i = 0; i < n; i++) {
    let d = base ? base.layout.at(base.place[i]!, f) : plan.first.at(i, f);
    for (const s of more) {
      const raw = clamp((f - s.turn.at - s.wait[i]!) / Math.max(1e-6, s.turn.len ?? 24));
      if (raw <= 0) continue;
      const b = s.layout.at(s.place[i]!, f);
      if (s.sink?.[i]) { const up = clamp((f - s.turn.at - s.rise![i]!) / Math.max(1e-6, s.turn.len ?? 24)); d = raw < 0.5 ? { ...d, r: d.r * (1 - 2 * raw) } : { ...b, r: b.r * Math.max(0, 2 * up - 1) }; continue; }
      const t = curveAt(s.turn.curve ?? "settle", raw), way = mixDot(d, b, t), bow = (s.turn.bend ?? 0) * Math.sin(Math.PI * clamp(t));
      if (bow) { way.x += -(b.y - d.y) * bow; way.y += (b.x - d.x) * bow; }
      d = way;
    }
    out[i] = d;
  }
  return out;
};
/** Every dot of the film on a frame, the followed ones last. */
export const dotsAt = (film: Film, f: number): Dot[] => {
  const plan = planOf(film), all = massAt(plan, f, film.dots), stars: Dot[] = [];
  const mass = film.last ? all.map((d, i) => film.last!(d, i, f)) : all;
  (film.star ?? []).forEach((s, k) => {
    const id = plan.stars[k]!;
    if (!s.keys.length || f < s.keys[0]!.at) return;
    let d = all[id]!;
    for (const key of s.keys) {
      if (f < key.at) break;
      const to = key.home ? all[id]! : { ...d, c2: undefined, v: undefined, ...(key.x !== undefined && { x: key.x }), ...(key.y !== undefined && { y: key.y }), ...(key.r !== undefined && { r: key.r }), ...(key.c !== undefined && { c: key.c }), ...(key.h !== undefined && { h: key.h }), ...(key.to?.(f) ?? {}) };
      const t = curveAt(key.curve ?? "settle", key.len === 0 ? 1 : clamp((f - key.at) / (key.len ?? 18))), was = d;
      d = mixDot(d, to, t);
      if (key.bend && t < 1) { const bow = key.bend * Math.sin(Math.PI * clamp(t)); d = { ...d, x: d.x - (to.y - was.y) * bow, y: d.y + (to.x - was.x) * bow }; }
    }
    if (!s.twin) mass[id] = { x: 0, y: 0, r: 0 };
    stars.push(d);
  });
  return [...mass, ...stars];
};
/** Where the followed dot is. */
export const starAt = (film: Film, f: number, k = 0): Dot => { const all = dotsAt(film, f), s = film.star![k]!; if (f < (s.keys[0]?.at ?? 0)) return all[planOf(film).stars[k]!]!; return all[film.dots + film.star!.slice(0, k).filter((q) => q.keys.length && f >= q.keys[0]!.at).length]!; };
export const lookAt = (film: Film, f: number): Look => (film.looks ?? []).reduce((l, k) => (f >= k.at ? k.look : l), film.look);
export const lensAt = (film: Film, f: number): [number, number, number] => {
  const keys = film.lens ?? [];
  let v: [number, number, number] = keys[0]?.v ?? [540, 960, 1];
  for (const k of keys.slice(1)) { if (f < k.at) break; const t = curveAt(k.curve ?? "hand", k.len === 0 ? 1 : clamp((f - k.at) / (k.len ?? 30))); v = [mix(v[0], k.v[0], t), mix(v[1], k.v[1], t), Math.exp(mix(Math.log(v[2]), Math.log(k.v[2]), t))]; }
  return v;
};
/** The mass makes room round a point: dots inside `r` are pushed to its edge, those behind less. Use in live() or film.last. */
export const avoid = (d: Dot, x: number, y: number, r: number, soft_ = 1.6): Dot => {
  const q = Math.hypot(d.x - x, d.y - y), far = r * soft_ + 1;
  if (r <= 0 || q >= far) return d;
  const to = r + (q / far) * (far - r), k = q < 1e-6 ? 0 : to / q;
  return { ...d, x: k ? x + (d.x - x) * k : x, y: k ? y + (d.y - y) * k : y - r };
};
/** A slow drift that never repeats at the eye, for a flock that is at rest but alive. 3 to 10 px. */
export const drift = (px: number, period = 120): ((d: Dot, i: number, f: number) => Dot) => (d, i, f) => ({
  ...d, x: d.x + px * Math.sin((f / period + d.y / 900) * 2 * Math.PI), y: d.y + px * 0.6 * Math.cos((f / period + d.x / 700) * 2 * Math.PI),
});
/** The dots of a grid swell from x, y until the frame is closed, on frame at + len. What stands in the grid stays until the front reaches it. On the frame at + len put `looks` and a turn with len: 0. */
export const flood = (l: Layout, { at, len = 22, x = 540, y = 820, kind = "offset", soft: q = 380 }: { at: number; len?: number; x?: number; y?: number; kind?: "square" | "offset"; soft?: number }): Layout => {
  const top = closed(l.gap ?? 32, kind) + 1, far = Math.max(...[-40, 1120].flatMap((a) => [-40, 1960].map((b) => Math.hypot(a - x, b - y)))) + q;
  return live(l, (d, _, f) => { if (f <= at) return d; const t = clamp((lin(f, at, at + len) ** 1.4 * far - Math.hypot(d.x - x, d.y - y)) / q); return { ...d, r: Math.max(d.r, top * t * t * (3 - 2 * t)) }; });
};
/** Radius at which the dots of a grid just close into a solid: 0.58 of the gap for offset, 0.71 for square. A flood uses a little more. */
export const closed = (gap: number, kind: "square" | "offset" = "offset") => gap * (kind === "offset" ? 0.6 : 0.73);
