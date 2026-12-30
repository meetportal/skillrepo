import { clamp } from "./ease";

/** Geometry of one sheet. Everything here is a pure function; nothing knows about time or drawing. */
export type P2 = [number, number];
export type P3 = [number, number, number];
export type Fold = {
  name: string;
  /** two points of the crease, on the sheet as it lies there after the folds before this one */
  line: [P2, P2];
  /** any point on the part that moves */
  side: P2;
  /** over: towards us and down on top. under: away from us and behind. */
  dir?: "over" | "under";
  /** only the panels whose middle lies in this box [x0, y0, x1, y1] of the flat sheet; for one layer of several */
  only?: [number, number, number, number];
  /** panels that were moved by these earlier folds go along whole, wherever they lie: for pleats, whose folds move together */
  carry?: string[];
  /** degrees of curl at half way, for a page */
  bend?: number;
  /** angle in degrees that counts as closed; 180 */
  max?: number;
  /** panels may stand in the air in any view: sort by depth, not by layer (planes) */
  free?: boolean;
  /** no hairline is drawn: the crease lies on a perforation */
  quiet?: boolean;
};
/** a b c d e f of an SVG matrix, sheet to folded plane */
export type Mat = [number, number, number, number, number, number];
export type Facet = { id: number; poly: P2[]; /** for every edge the fold that made it, -1 outer edge, -2 a seam of a bend */ edge: number[]; map: Mat; moves: boolean[]; strip: number[] };
export type Model = { folds: Fold[]; facets: Facet[]; /** distance and frame of every fold */ axes: { a: P2; u: P2; n: P2; reach: number; strips: number }[] };

const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const dot = (a: P2, b: P2) => a[0] * b[0] + a[1] * b[1];
export const apply = (m: Mat, p: P2): P2 => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
export const area = (q: P2[]) => q.reduce((s, p, i) => { const n = q[(i + 1) % q.length]!; return s + p[0] * n[1] - n[0] * p[1]; }, 0) / 2;
export const middle = (q: P2[]): P2 => { const a = area(q) || 1; let x = 0, y = 0; q.forEach((p, i) => { const n = q[(i + 1) % q.length]!, c = p[0] * n[1] - n[0] * p[1]; x += (p[0] + n[0]) * c; y += (p[1] + n[1]) * c; }); return [x / (6 * a), y / (6 * a)]; };
const reflect = (a: P2, n: P2): Mat => { const [x, y] = n, d = 2 * dot(a, n); return [1 - 2 * x * x, -2 * x * y, -2 * x * y, 1 - 2 * y * y, d * x, d * y]; };
const times = (m: Mat, k: Mat): Mat => [m[0] * k[0] + m[2] * k[1], m[1] * k[0] + m[3] * k[1], m[0] * k[2] + m[2] * k[3], m[1] * k[2] + m[3] * k[3], m[0] * k[4] + m[2] * k[5] + m[4], m[1] * k[4] + m[3] * k[5] + m[5]];
export const invert = (m: Mat): Mat => { const d = m[0] * m[3] - m[1] * m[2]; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; };

/** The part of a polygon where dist >= 0. New edges carry `tag`. */
const half = (poly: P2[], edge: number[], dist: (p: P2) => number, tag: number): [P2[], number[]] => {
  const q: P2[] = [], e: number[] = [];
  poly.forEach((p, i) => {
    const n = poly[(i + 1) % poly.length]!, dp = dist(p), dn = dist(n), t = edge[i]!;
    const cut = (): P2 => [p[0] + ((n[0] - p[0]) * dp) / (dp - dn), p[1] + ((n[1] - p[1]) * dp) / (dp - dn)];
    if (dp >= 0) { q.push(p); if (dn >= 0) e.push(t); else { e.push(t); q.push(cut()); e.push(tag); } }
    else if (dn >= 0) { q.push(cut()); e.push(t); }
  });
  return [q, e];
};

const cache = new WeakMap<Fold[], Map<string, Model>>();
/** Cuts the outline along every fold once, first fold first, each line given on the sheet as folded so far. */
export const crease = (outline: P2[], folds: Fold[]): Model => {
  const key = JSON.stringify(outline);
  const hit = cache.get(folds)?.get(key);
  if (hit) return hit;
  let list: Omit<Facet, "id">[] = [{ poly: outline, edge: outline.map(() => -1), map: [1, 0, 0, 1, 0, 0], moves: [], strip: [] }];
  const axes: Model["axes"] = [];
  folds.forEach((fold, k) => {
    const [a, b] = fold.line, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u: P2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    let n: P2 = [-u[1], u[0]];
    if (dot(sub(fold.side, a), n) < 0) n = [-n[0], -n[1]];
    const next: typeof list = [];
    const far = Math.max(1, ...list.flatMap((q) => q.poly.map((p) => dot(sub(apply(q.map, p), a), n))));
    const strips = fold.bend ? 14 : 1;
    axes.push({ a, u, n, reach: far, strips });
    const mirror = reflect(a, n);
    for (const q of list) {
      const whole = fold.carry?.some((c) => q.moves[folds.findIndex((o) => o.name === c)]);
      if (whole) { next.push({ ...q, map: times(mirror, q.map), moves: [...q.moves, true], strip: [...q.strip, 0] }); continue; }
      const dist = (p: P2) => { const d = dot(sub(apply(q.map, p), a), n); return Math.abs(d) < 0.02 ? 0 : d; };
      const box = fold.only, m = middle(half(q.poly, q.edge, dist, k)[0]);
      const out = box && (m[0] < box[0] || m[0] > box[2] || m[1] < box[1] || m[1] > box[3]);
      if (out || q.poly.every((p) => dist(p) <= 0)) { next.push({ ...q, moves: [...q.moves, false], strip: [...q.strip, 0] }); continue; }
      if (q.poly.some((p) => dist(p) < 0)) {
        const [poly, edge] = half(q.poly, q.edge, (p) => -dist(p), k);
        if (Math.abs(area(poly)) > 0.5) next.push({ ...q, poly, edge, moves: [...q.moves, false], strip: [...q.strip, 0] });
      }
      const map = times(mirror, q.map);
      let [poly, edge] = half(q.poly, q.edge, dist, k);
      for (let s = 0; s < strips; s++) {
        const lo = (far * s) / strips, hi = (far * (s + 1)) / strips;
        let part: [P2[], number[]] = s ? half(poly, edge, (p) => dist(p) - lo, -2) : [poly, edge];
        if (s < strips - 1) part = half(part[0], part[1], (p) => hi - dist(p), -2);
        if (part[0].length > 2 && Math.abs(area(part[0])) > 0.5) next.push({ poly: part[0], edge: part[1], map, moves: [...q.moves, true], strip: [...q.strip, s] });
      }
    }
    list = next;
  });
  const model = { folds, axes, facets: list.map((q, id) => ({ ...q, id })) };
  if (!cache.has(folds)) cache.set(folds, new Map());
  cache.get(folds)!.set(key, model);
  return model;
};

/** Where a sheet point of this panel is in space when the folds are closed by t (0 open, 1 closed). */
export const place3 = (m: Model, q: Facet, t: number[]) => {
  const ops = m.folds.flatMap((fold, k) => {
    if (!q.moves[k] || t[k]! <= 0) return [];
    const { a, n, reach, strips } = m.axes[k]!, up = fold.dir === "under" ? -1 : 1;
    const base = ((fold.max ?? 180) * Math.PI / 180) * t[k]!;
    const curl = ((fold.bend ?? 0) * Math.PI / 180) * Math.sin(Math.PI * clamp(t[k]!));
    // the free edge lags behind the crease
    const phi = (s: number) => clamp(base + curl * (0.35 - (1.35 * (s + 0.5)) / strips), 0, Math.PI);
    const w = reach / strips, i = q.strip[k]!;
    let X = 0, Z = 0;
    for (let s = 0; s < i; s++) { X += w * Math.cos(phi(s)); Z += w * Math.sin(phi(s)); }
    const c = Math.cos(phi(i)), s = Math.sin(phi(i)), d0 = w * i;
    return [(p: P3): P3 => {
      const d = (p[0] - a[0]) * n[0] + (p[1] - a[1]) * n[1], z = p[2] * up;
      const nd = X + (d - d0) * c - z * s, nz = Z + (d - d0) * s + z * c;
      return [p[0] + n[0] * (nd - d), p[1] + n[1] * (nd - d), nz * up];
    }];
  });
  return (p: P2): P3 => ops.reduce<P3>((v, op) => op(v), [p[0], p[1], 0]);
};

/** Layers as a tree: what lies below, what above. Exact for paper that is folded in order; nothing is ever sorted by guess. */
export type Pile = { flat: Facet[] } | { low: Pile; high: Pile; fold: number; angle: number };
const keep = (p: Pile, ok: (q: Facet) => boolean): Pile | null => {
  if ("flat" in p) { const flat = p.flat.filter(ok); return flat.length ? { flat } : null; }
  const low = keep(p.low, ok), high = keep(p.high, ok);
  return low && high ? { ...p, low, high } : low ?? high;
};
export const flip = (p: Pile): Pile => ("flat" in p ? p : { ...p, low: flip(p.high), high: flip(p.low) });
export const pile = (m: Model, t: number[]): Pile => {
  let all: Pile = { flat: m.facets };
  m.folds.forEach((fold, k) => {
    if (t[k]! <= 0) return;
    const angle = (fold.max ?? 180) * t[k]!;
    const rest = keep(all, (q) => !q.moves[k]);
    let part = keep(all, (q) => q.moves[k]!);
    if (!part) return;
    if (angle > 90) part = flip(part);
    if (!rest) { all = part; return; }
    all = fold.dir === "under" ? { low: part, high: rest, fold: k, angle } : { low: rest, high: part, fold: k, angle };
  });
  return all;
};
export const faces = (p: Pile): Facet[] => ("flat" in p ? p.flat : [...faces(p.low), ...faces(p.high)]);

/** The panel you see at x, y of the folded plane when only the named folds are closed, and its map. For writing on a folded sheet. */
export const seenAt = (m: Model, closed: string[], x: number, y: number, behind = false) => {
  const t = m.folds.map((q) => (closed.includes(q.name) ? 1 : 0));
  const list = faces(behind ? flip(pile(m, t)) : pile(m, t));
  for (let i = list.length - 1; i >= 0; i--) {
    const q = list[i]!;
    let map: Mat = [1, 0, 0, 1, 0, 0];
    m.folds.forEach((_, k) => { if (q.moves[k] && t[k]) map = times(reflect(m.axes[k]!.a, m.axes[k]!.n), map); });
    if (inside(q.poly.map((p) => apply(map, p)), [x, y])) return { facet: q, map };
  }
  return null;
};
export const inside = (q: P2[], p: P2) => {
  let c = false;
  q.forEach((a, i) => { const b = q[(i + 1) % q.length]!; if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; });
  return c;
};

/* ---------- outlines ---------- */
export const rect = (w: number, h: number): P2[] => [[0, 0], [w, 0], [w, h], [0, h]];
const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 14): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
export const rounded = (w: number, h: number, r = 24): P2[] => [...arc(r, r, r, 180, 270), ...arc(w - r, r, r, 270, 360), ...arc(w - r, h - r, r, 0, 90), ...arc(r, h - r, r, 90, 180)];
/** A ticket: round bites in the four corners, or half circles at the ends of the tear line when `at` is given (share of the height, or of the width with `way: "down"`). */
export const ticket = (w: number, h: number, o: { notch?: number; at?: number; way?: "across" | "down" } = {}): P2[] => {
  const r = o.notch ?? 34;
  if (o.at === undefined) return [...arc(0, 0, r, 90, 0), ...arc(w, 0, r, 180, 90), ...arc(w, h, r, 270, 180), ...arc(0, h, r, 0, -90)];
  if (o.way === "down") { const x = w * o.at; return [[0, 0], ...arc(x, 0, r, 180, 0), [w, 0], [w, h], ...arc(x, h, r, 0, -180), [0, h]]; }
  const y = h * o.at;
  return [[0, 0], [w, 0], ...arc(w, y, r, 270, 90), [w, h], [0, h], ...arc(0, y, r, 90, -90)];
};
/** Cuts an outline along a straight level (y) or upright (x) line; both halves get the same row of half holes, so they fit. The halves keep the coordinates of the whole sheet. */
export const cut = (outline: P2[], at: { y: number } | { x: number }, o: { holes?: number; r?: number } = {}): [P2[], P2[]] => {
  const level = "y" in at, v = level ? at.y : at.x, r = o.r ?? 7;
  const dist = (p: P2) => v - (level ? p[1] : p[0]);
  const one = (sign: number): P2[] => {
    const [poly, edge] = half(outline, outline.map(() => -1), (p) => dist(p) * sign, 9);
    return poly.flatMap((p, i): P2[] => {
      if (edge[i] !== 9) return [p];
      const n = poly[(i + 1) % poly.length]!, c = level ? 0 : 1, a = p[c], b = n[c], d = Math.sign(b - a), L = Math.abs(b - a);
      const count = o.holes ?? Math.round(L / (r * 3.6)), step = L / count;
      const out: P2[] = [p];
      for (let k = 0; k < count; k++) {
        const mid = a + d * step * (k + 0.5);
        for (let j = 0; j <= 8; j++) { const w = (Math.PI * j) / 8, along = mid - d * r * Math.cos(w), deep = v - sign * r * Math.sin(w); out.push(level ? [along, deep] : [deep, along]); }
      }
      return out;
    });
  };
  return [one(1), one(-1)];
};

/* ---------- forms ---------- */
/** The same folds on another place of the sheet: for a form that uses only a part, or a half made by `cut` (halves keep the coordinates of the whole). */
export const shift = (folds: Fold[], dx: number, dy: number): Fold[] => folds.map((q) => ({ ...q, line: q.line.map((p) => [p[0] + dx, p[1] + dy]) as [P2, P2], side: [q.side[0] + dx, q.side[1] + dy], only: q.only && [q.only[0] + dx, q.only[1] + dy, q.only[2] + dx, q.only[3] + dy] }));
/** Leaflet: equal panels one above the other, rolled up from below. Folds `p1` (lowest) .. ; closed it is one panel high. under (default): the top panel stays the cover. over: the back shows. */
export const card = (w: number, h: number, n = 3, dir: "over" | "under" = "under"): Fold[] => Array.from({ length: n - 1 }, (_, i) => { const y = (h * (n - 1 - i)) / n; return { name: `p${i + 1}`, line: [[0, y], [w, y]], side: [w / 2, h], dir } as Fold; });
/** Zigzag: panels one above the other that open like a map. Closed only the first panel shows, all others lie behind it. Move the folds together. */
export const zigzag = (w: number, h: number, n = 4): Fold[] => Array.from({ length: n - 1 }, (_, i) => { const k = n - 1 - i, y = (h * k) / n; return { name: `z${k}`, line: [[0, y], [w, y]], side: [w / 2, h * 2], dir: k % 2 ? "under" : "over" } as Fold; });
/** Two doors that open to the left and right: `left`, `right`. */
export const gate = (w: number, h: number): Fold[] => [
  { name: "left", line: [[w / 4, 0], [w / 4, h]], side: [0, h / 2], dir: "over" },
  { name: "right", line: [[(w * 3) / 4, 0], [(w * 3) / 4, h]], side: [w, h / 2], dir: "over" },
];
/** Once down, once across: `down` (right half over the left), `across` (lower half up behind). */
export const quarter = (w: number, h: number): Fold[] => [
  { name: "across", line: [[0, h / 2], [w, h / 2]], side: [w / 2, h], dir: "under" },
  { name: "down", line: [[w / 2, 0], [w / 2, h]], side: [w, h / 4], dir: "under" },
];
/** Halved `n` times, 1 to 3: `low` (lower half up behind), `mid` (again), `leaf` (right half behind the left). Closed it shows the first field; opened one after the other, last first, it is twice as large each time: 1, 2, 4, 8 fields. Seen from behind (turn 180) it opens to the whole back at once. */
export const halves = (w: number, h: number, n = 3): Fold[] => ([
  { name: "low", line: [[0, h / 2], [w, h / 2]], side: [w / 2, h], dir: "under" },
  { name: "mid", line: [[0, h / 4], [w, h / 4]], side: [w / 2, h / 2 - 1], dir: "under" },
  { name: "leaf", line: [[w / 2, 0], [w / 2, h]], side: [w, h / 8], dir: "under" },
] as Fold[]).slice(0, n);
/** A pleat that swallows the band from y0 to y1: `tuck` and `back`, always moved together. What was under the band closes up to what was above it. `upright`: the band runs from x0 to x1 and w is the height of the sheet. */
export const pleat = (w: number, y0: number, y1: number, way: "level" | "upright" = "level"): Fold[] => {
  const m = (y0 + y1) / 2, p = (along: number, at: number): P2 => (way === "level" ? [along, at] : [at, along]);
  return [
    { name: "back", line: [p(0, m), p(w, m)], side: p(w / 2, y1 + 9999), dir: "over" },
    { name: "tuck", line: [p(0, y0), p(w, y0)], side: p(w / 2, y0 + 1), dir: "under", carry: ["back"] },
  ];
};
/** A letter that is its own envelope. `side` width folded in left and right, `flap` its length as a share of the closed width, `over` 1 lets the pocket end exactly at the flap's crease. Folds in order: `sideL`, `sideR`, `cornerL`, `cornerR` (the top becomes a point), `pocket`, `flap`. Best on a sheet 1.4 to 1.7 times as high as wide; size and middle of the closed letter come from `letterBox(w, h)`. The outside shows the back colour; turn it (turn: 180) for a plain front to write on. */
export const letter = (w: number, h: number, o: { side?: number; flap?: number; over?: number } = {}): Fold[] => {
  const s = o.side ?? w * 0.1, W = w - 2 * s, top = W * (o.flap ?? 0.47), y1 = top + ((h - top) / 2) * (o.over ?? 1.012), inset = Math.min(W * 0.44, top * 0.95);
  return [
    { name: "sideL", line: [[s, 0], [s, h]], side: [0, h / 2], dir: "over" },
    { name: "sideR", line: [[w - s, 0], [w - s, h]], side: [w, h / 2], dir: "over" },
    { name: "cornerL", line: [[s, top], [s + inset, 0]], side: [s, 0], dir: "over" },
    { name: "cornerR", line: [[w - s, top], [w - s - inset, 0]], side: [w - s, 0], dir: "over" },
    { name: "pocket", line: [[0, y1], [w, y1]], side: [w / 2, h], dir: "over" },
    { name: "flap", line: [[0, top], [w, top]], side: [w / 2, 0], dir: "over" },
  ];
};
/** Middle and size of the closed letter, in sheet pixels: use the middle as `on` of its pose. */
export const letterBox = (w: number, h: number, o: { side?: number; flap?: number; over?: number } = {}) => { const f = letter(w, h, o), top = f[5]!.line[0][1], low = f[4]!.line[0][1], s = f[0]!.line[0][0]; return { on: [w / 2, (top + low) / 2] as P2, w: w - 2 * s, h: low - top }; };
/** A cut envelope blank: the middle is w by h and starts at `at`; four flaps stand out from it. Use its `outline` as the sheet, its `folds` as the form: `left`, `right`, `bottom`, `top`. A card can sit in it (`between`, fold "left"). */
export const envelope = (w: number, h: number) => {
  const t = h * 0.6, b = h * 0.66, s = Math.min(w * 0.44, h * 0.62), c = 0.07;
  const x0 = s, x1 = s + w, y0 = t, y1 = t + h, mx = s + w / 2, my = t + h / 2;
  const outline: P2[] = [[x0, y0], [mx - w * c, 0], [mx + w * c, 0], [x1, y0], [x1 + s, my - h * c * 2], [x1 + s, my + h * c * 2], [x1, y1], [mx + w * c, y1 + b], [mx - w * c, y1 + b], [x0, y1], [0, my + h * c * 2], [0, my - h * c * 2]];
  const folds: Fold[] = [
    { name: "left", line: [[x0, y0], [x0, y1]], side: [0, my], dir: "over" },
    { name: "right", line: [[x1, y0], [x1, y1]], side: [x1 + s, my], dir: "over" },
    { name: "bottom", line: [[x0, y1], [x1, y1]], side: [mx, y1 + b], dir: "over" },
    { name: "top", line: [[x0, y0], [x1, y0]], side: [mx, 0], dir: "over" },
  ];
  return { outline, folds, at: [x0, y0] as P2, on: [mx, my] as P2, w: x1 + s, h: y1 + b };
};
/** The dart: `cl` `cr` corners in, `half` folded along the middle, `wing` `wing2` down on both sides. Nose at the top middle of the sheet. */
export const plane = (w: number, h: number): Fold[] => { const m = w / 2; return [
  { name: "cl", line: [[0, m], [m, 0]], side: [0, 0], dir: "over" },
  { name: "cr", line: [[m, 0], [w, m]], side: [w, 0], dir: "over" },
  { name: "dl", line: [[m - h * 0.414, h], [m, 0]], side: [m - h, h * 0.5], dir: "over" },
  { name: "dr", line: [[m, 0], [m + h * 0.414, h]], side: [m + h, h * 0.5], dir: "over" },
  { name: "half", line: [[m, 0], [m, h]], side: [w, h / 2], dir: "under", free: true },
  { name: "wing", line: [[m, 0], [m * 0.8, h]], side: [0, h / 2], dir: "over", only: [0, 0, m, h], free: true },
  { name: "wing2", line: [[m, 0], [m * 0.8, h]], side: [0, h / 2], dir: "under", only: [m, 0, w, h], free: true },
]; };
/** A leaf that turns about its left (or right) edge line at x, with a curl: `page`. */
export const page = (x: number, h: number, o: { bend?: number; from?: "right" | "left" } = {}): Fold[] => [{ name: "page", line: [[x, 0], [x, h]], side: [o.from === "left" ? x - 1 : x + 1, h / 2], dir: "over", bend: o.bend ?? 46 }];
