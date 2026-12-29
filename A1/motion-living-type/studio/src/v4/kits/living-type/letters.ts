import { clamp, mix } from "../gradient-flow/ease";
import google from "./google.json";
import roboto from "./roboto.json";
import science from "./science.json";

type Glyph = { o: string; p: number[][]; a: number[] };
export type Face = { axes: [string, number[]][]; cap: number; xh: number; space: number[]; glyphs: Record<string, Glyph>; kern: Record<string, number[]> };
/** Another typeface: run tools/living_outlines.py and add its file here. */
export const FACES = { science, roboto, google } as unknown as Record<string, Face>;
export type FaceName = "science" | "roboto" | "google";

/** The state of a word or of one letter. Sizes in px, axes in the units of the font. */
export type Look = {
  face?: FaceName;
  size: number;
  /** science 100 to 900, roboto 100 to 1000, google 1 to 1000 */
  wght?: number;
  /** science 50 to 200, roboto and google 25 to 151 */
  wdth?: number;
  /** -10 (leaning forward) to 0 */
  slnt?: number;
  /** space after every letter in em */
  track?: number;
  /** kerning by eye in em, after a pair: { "rt": 0.01 } */
  pairs?: Record<string, number>;
};
/** What one letter may have of its own. `gap` is extra space after it in px, `into` lets the letter flow into another one by `t` (0 to 1) while the word stands: spacing goes along. */
export type Own = Partial<Look> & { gap?: number; into?: string; t?: number };
export type Per = (i: number, ch: string) => Own | undefined;
export type Ink = { ch: string; i: number; x: number; adv: number; d: string; x0: number; x1: number; y0: number; y1: number; look: Look };
export type Row = { text: string; glyphs: Ink[]; width: number; x0: number; x1: number; top: number; bottom: number; cap: number; xh: number; size: number; /** set by fitRow: tracking in em it had to add because the width axis was at its end */ loose?: number };

export const faceOf = (l: Look) => FACES[l.face ?? "roboto"]!;
export const axisRange = (l: Look, tag: "wght" | "wdth" | "slnt"): [number, number] => {
  const s = faceOf(l).axes.find((a) => a[0] === tag)?.[1] ?? [0];
  return [s[0]!, s[s.length - 1]!];
};
const BASE = { wght: 400, wdth: 100, slnt: 0 } as Record<string, number>;
/** Which corners of the axis grid make this look, and how much of each. */
const corners = (l: Look): [number, number][] => {
  let out: [number, number][] = [[0, 1]];
  for (const [tag, s] of faceOf(l).axes) {
    const v = clamp((l as Record<string, unknown>)[tag] as number ?? BASE[tag] ?? 0, s[0], s[s.length - 1]);
    let i = 0;
    while (i < s.length - 2 && v >= s[i + 1]!) i++;
    const t = s.length === 1 ? 0 : (v - s[i]!) / (s[i + 1]! - s[i]!);
    const next: [number, number][] = [];
    for (const [n, w] of out) {
      if (t < 1) next.push([n * s.length + i, w * (1 - t)]);
      if (t > 0) next.push([n * s.length + i + 1, w * t]);
    }
    out = next;
  }
  return out;
};
const at = (v: number[], k: [number, number][]) => k.reduce((sum, [n, w]) => sum + v[n]! * w, 0);
const memo = <T,>(max: number) => {
  const m = new Map<string, T>();
  return (key: string, make: () => T) => {
    const hit = m.get(key);
    if (hit !== undefined) return hit;
    if (m.size > max) m.clear();
    const v = make();
    m.set(key, v);
    return v;
  };
};
const id = (l: Look) => `${l.face ?? "roboto"}|${l.size}|${l.wght}|${l.wdth}|${l.slnt}`;
type Shape = Pick<Ink, "d" | "x0" | "x1" | "y0" | "y1" | "adv">;
const shapes = memo<Shape>(20000);
/** One letter at one look, origin at its left foot, y up is negative. */
export const shapeOf = (ch: string, l: Look): Shape => shapes(ch + id(l), () => {
  const face = faceOf(l), g = face.glyphs[ch], u = l.size / 1000;
  if (!g) throw new Error(`no outline for "${ch}"; add it to CHARS in tools/living_outlines.py and make the face again`);
  const k = corners(l);
  let d = "", n = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  let px = 0, py = 0;
  const get = () => { const x = k.reduce((s, [c, w]) => s + g.p[c]![n]! * w, 0) * u, y = -k.reduce((s, [c, w]) => s + g.p[c]![n + 1]! * w, 0) * u; n += 2; return [x, y] as const; };
  const see = (x: number, y: number) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  const s = (x: number, y: number) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  for (const op of g.o) {
    if (op === "Z") { d += "Z"; continue; }
    if (op === "Q") {
      const [cx, cy] = get(), [x, y] = get();
      for (const t of [0.25, 0.5, 0.75]) see((1 - t) ** 2 * px + 2 * t * (1 - t) * cx + t * t * x, (1 - t) ** 2 * py + 2 * t * (1 - t) * cy + t * t * y);
      see(x, y); d += `Q${s(cx, cy)} ${s(x, y)}`; px = x; py = y;
    } else if (op === "C") {
      const [ax, ay] = get(), [bx, by] = get(), [x, y] = get();
      for (const t of [0.25, 0.5, 0.75]) { const m = 1 - t; see(m ** 3 * px + 3 * m * m * t * ax + 3 * m * t * t * bx + t ** 3 * x, m ** 3 * py + 3 * m * m * t * ay + 3 * m * t * t * by + t ** 3 * y); }
      see(x, y); d += `C${s(ax, ay)} ${s(bx, by)} ${s(x, y)}`; px = x; py = y;
    } else { const [x, y] = get(); see(x, y); d += op + s(x, y); px = x; py = y; }
  }
  return { d, x0, x1, y0, y1, adv: at(g.a, k) * u };
});

const rows = memo<Row>(3000);
/** One line of type: exact outlines, ink edges and spacing. x runs from 0, the baseline is y 0. Letters with a look of their own push their neighbours. */
export const setRow = (text: string, look: Look, per?: Per): Row => {
  const own = [...text].map((ch, i) => ({ ...look, ...(per?.(i, ch) ?? {}) }) as Look & Own);
  return rows(text + "#" + look.track + JSON.stringify(look.pairs ?? 0) + own.map((l) => id(l) + "," + (l.gap ?? 0) + "," + l.track + "," + (l.t ? `${l.into}${l.t.toFixed(4)}` : "")).join(";"), () => {
    const glyphs: Ink[] = [];
    let x = 0;
    const all = [...text];
    all.forEach((ch, i) => {
      const l = own[i]!, n = own[i + 1] ?? l, next = all[i + 1] ?? "", size = (l.size + n.size) / 2;
      const kern = faceOf(l).kern[ch + next];
      const gap = (((l.track ?? 0) + (n.track ?? 0)) / 2 + (look.pairs?.[ch + next] ?? 0)) * size + (l.gap ?? 0) + (kern ? ((at(kern, corners(l)) + at(kern, corners(n))) / 2 / 1000) * size : 0);
      if (ch === " ") { x += (at(faceOf(l).space, corners(l)) / 1000) * l.size + gap; return; }
      let s = shapeOf(ch, l);
      if (l.into && l.t) {
        const e = shapeOf(l.into, l), t = l.t, v = (a: number, b: number) => mix(a, b, t);
        s = { d: morphPath(s.d, e.d, t), x0: v(s.x0, e.x0), x1: v(s.x1, e.x1), y0: v(s.y0, e.y0), y1: v(s.y1, e.y1), adv: v(s.adv, e.adv) };
      }
      glyphs.push({ ch, i, x, adv: s.adv, d: s.d, x0: x + s.x0, x1: x + s.x1, y0: s.y0, y1: s.y1, look: l });
      x += s.adv + gap;
    });
    if (!glyphs.length) throw new Error("setRow: the text is empty");
    const f = faceOf(look);
    return {
      text, glyphs, width: x, size: look.size, cap: (f.cap * look.size) / 1000, xh: (f.xh * look.size) / 1000,
      x0: Math.min(...glyphs.map((g) => g.x0)), x1: Math.max(...glyphs.map((g) => g.x1)), top: Math.min(...glyphs.map((g) => g.y0)), bottom: Math.max(...glyphs.map((g) => g.y1)),
    };
  });
};

export type Align = "c" | "l" | "r";
/** Where a row starts so that its ink sits on x. Closing stops and commas hang half outside the centre. */
export const startOf = (r: Row, x: number, align: Align = "c", hang = true) => {
  const n = r.glyphs.length;
  let k = n;
  while (hang && k > 1 && ".,…".includes(r.glyphs[k - 1]!.ch)) k--;
  const end = k < n ? r.glyphs[k - 1]!.x1 + (r.x1 - r.glyphs[k - 1]!.x1) * 0.5 : r.x1;
  return align === "l" ? x - r.x0 : align === "r" ? x - r.x1 : x - (r.x0 + end) / 2;
};
/** Ink box of letter i (index in the string) when the row is drawn at x, y. */
export const inkOf = (r: Row, i: number, x: number, y: number, align: Align = "c") => {
  const g = r.glyphs.find((q) => q.i === i);
  if (!g) throw new Error(`inkOf: letter ${i} of "${r.text}" is a space or missing`);
  const s = startOf(r, x, align);
  return { x0: s + g.x0, x1: s + g.x1, y0: y + g.y0, y1: y + g.y1, cx: s + (g.x0 + g.x1) / 2, cy: y + (g.y0 + g.y1) / 2, w: g.x1 - g.x0, h: g.y1 - g.y0 };
};
/** Centre and half width of a full stop, or of the dot of an i or j. */
export const dotOf = (r: Row, i: number, x: number, y: number, align: Align = "c") => {
  const b = inkOf(r, i, x, y, align), g = r.glyphs.find((q) => q.i === i)!;
  if (!"ij!?".includes(g.ch)) return { x: b.cx, y: b.cy, r: Math.min(b.w, b.h) / 2 };
  const parts = flatten(g.d, 24).map((c) => ({ x0: Math.min(...c.map((p) => p[0])), x1: Math.max(...c.map((p) => p[0])), y0: Math.min(...c.map((p) => p[1])), y1: Math.max(...c.map((p) => p[1])) }));
  parts.sort((a, c) => ("ij".includes(g.ch) ? a.y0 - c.y0 : c.y1 - a.y1));
  const q = parts[0]!, s = startOf(r, x, align) + g.x;
  return { x: s + (q.x0 + q.x1) / 2, y: y + (q.y0 + q.y1) / 2, r: (q.y1 - q.y0) / 2 };
};

/** The outline of an i, j, ! or ? in two pieces, its dot and the rest. Other letters have no dot; a full stop is all dot. */
export const splitDot = (ch: string, d: string): { dot: string; rest: string } => {
  if (ch === ".") return { dot: d, rest: "" };
  if (!"ij!?:".includes(ch)) return { dot: "", rest: d };
  const rings = d.split("Z").filter(Boolean).map((q) => q + "Z"), low = (q: string) => { const y = flatten(q, 24)[0]!.map((v) => v[1]); return (Math.min(...y) + Math.max(...y)) / 2; };
  rings.sort((a, b) => ("ij".includes(ch) ? low(a) - low(b) : low(b) - low(a)));
  return { dot: rings[0]!, rest: rings.slice(1).join("") };
};

/** Width of an upright stem in px: what the eye reads as boldness. */
const stems = memo<number>(60000);
export const stemOf = (l: Look): number => stems(id({ ...l, size: 1000, slnt: 0 }), () => stemAt({ ...l, size: 1000 })) * (l.size / 1000);
const stemAt = (l: Look): number => {
  const f = faceOf(l), g = f.glyphs["l"]!, k = corners({ ...l, slnt: 0 });
  // the l may have a foot: measure it half way up
  const y = f.xh * 0.5, xs: number[] = [];
  let n = 0, px = 0, py = 0, sx = 0, sy = 0;
  const cut = (x: number, yy: number) => { if ((py - y) * (yy - y) < 0) xs.push(px + ((x - px) * (y - py)) / (yy - py)); px = x; py = yy; };
  for (const op of g.o) {
    if (op === "Z") { cut(sx, sy); continue; }
    n += op === "Q" ? 2 : op === "C" ? 4 : 0;
    const x = k.reduce((s, [c, w]) => s + g.p[c]![n]! * w, 0), yy = k.reduce((s, [c, w]) => s + g.p[c]![n + 1]! * w, 0);
    n += 2;
    if (op === "M") { px = sx = x; py = sy = yy; } else cut(x, yy);
  }
  return ((Math.max(...xs) - Math.min(...xs)) * l.size) / 1000;
};
/** The same look with the weight at which its stems are `px` wide. Use it when size or width changes and the colour of the type must not. */
export const keepStem = <T extends Look>(l: T, px: number): T => {
  let [a, b] = axisRange(l, "wght");
  for (let i = 0; i < 14; i++) {
    const m = (a + b) / 2;
    if (stemOf({ ...l, wght: m }) < px) a = m; else b = m;
  }
  return { ...l, wght: Math.round((a + b) * 5) / 10 };
};

export type Fitted = { row: Row; look: Look; per: Per; ok: boolean };
/** Finds the width axis at which the ink of the row is exactly `width` px. `open` gives letters different shares (1 is normal, 0 stays at the narrowest);
 *  with `stem` every letter keeps that stem. What the axis cannot do goes into tracking, `ok` is false when that is more than 0.03 em. */
export const fitRow = (text: string, look: Look, width: number, o: { open?: number[]; stem?: number; per?: Per } = {}): Fitted => {
  const [lo, hi] = axisRange(look, "wdth");
  const make = (v: number, track = look.track ?? 0): [Row, Per] => {
    const per: Per = (i, ch) => {
      const own = o.per?.(i, ch) ?? {};
      const l = { ...look, track, wdth: Math.round(mix(lo, hi, clamp(v * (o.open?.[i] ?? 1))) * 20) / 20, ...own };
      return o.stem ? keepStem(l, o.stem) : l;
    };
    return [setRow(text, { ...look, track }, per), per];
  };
  const wide = (r: Row) => r.x1 - r.x0;
  let a = 0, b = Math.max(1, ...(o.open ?? []).filter((q) => q > 0).map((q) => 1 / q));
  for (let i = 0; i < 15; i++) {
    const m = (a + b) / 2;
    if (wide(make(m)[0]) < width) a = m; else b = m;
  }
  const n = [...text].length - 1;
  let track = look.track ?? 0, [row, per] = make((a + b) / 2);
  for (let i = 0; i < 3 && n > 0; i++) {
    track += (width - wide(row)) / n / look.size;
    [row, per] = make((a + b) / 2, track);
  }
  const loose = Math.round((track - (look.track ?? 0)) * 1000) / 1000;
  return { row: { ...row, loose }, per, look: { ...look, track }, ok: Math.abs(loose) < 0.03 };
};

/** The sizes between which a word can fill `width` by its width axis alone: [smallest, largest]. Beyond them fitRow has to space or squeeze. */
export const sizeRange = (text: string, look: Omit<Look, "size">, width: number, stem?: number): [number, number] => {
  const [lo, hi] = axisRange({ ...look, size: 1 }, "wdth");
  const ends = [hi, lo].map((wdth) => {
    let size = 200;
    for (let i = 0; i < 12; i++) { const l = { ...look, size, wdth }, r = setRow(text, stem ? keepStem(l, stem) : l); size *= width / (r.x1 - r.x0); }
    return Math.round(size);
  });
  return [ends[0]!, ends[1]!];
};

/** A row that opens a gap of `gap` px after letter `after`, right under (or over) the place `at` in the frame, while its outer edges stay on x and x + width.
 *  For something that falls through a word, or a letter that is let in. gap 0 gives the closed word. ok is false when the letters cannot make that much room there. */
export const holeRow = (text: string, look: Look, x: number, width: number, o: { after: number; at: number; gap: number; stem?: number }): Fitted => {
  const n = [...text].length, make = (v: number) => fitRow(text, look, width, { stem: o.stem, open: Array.from({ length: n }, (_, i) => (i <= o.after ? v : 1)), per: (i) => (i === o.after ? { gap: o.gap } : {}) });
  const mid = (q: Fitted) => { const g = q.row.glyphs, k = g.findIndex((c) => c.i > o.after); return (g[k - 1]!.x1 + g[k]!.x0) / 2 + x - q.row.x0; };
  if (o.gap <= 0) return fitRow(text, look, width, { stem: o.stem });
  let lo = 0.02, hi = 50;
  for (let i = 0; i < 16; i++) { const m = Math.sqrt(lo * hi); if (mid(make(m)) < o.at) lo = m; else hi = m; }
  const fit = make(Math.sqrt(lo * hi));
  return { ...fit, ok: fit.ok && Math.abs(mid(fit) - o.at) < 4 };
};

export type BlockRow = { text: string; /** share of the height, 1 is normal */ h?: number; /** share of the width for each letter */ open?: number[]; fill?: string; /** stem of its own in px */ stem?: number };
export type Placed = Fitted & { text: string; x: number; y: number; h: number; fill?: string; n: number };
/** A justified block of capitals. The four outer edges stay on the box whatever the rows and letters trade among themselves. */
export const packBlock = (rs: BlockRow[], box: { x: number; y: number; w: number; h: number }, look: Omit<Look, "size">, o: { gap?: number; stem?: number } = {}): Placed[] => {
  const live = rs.map((r, n) => ({ r, n })).filter(({ r }) => (r.h ?? 1) > 0.02);
  const gap = o.gap ?? 22, sum = live.reduce((s, { r }) => s + (r.h ?? 1), 0), room = box.h - gap * (live.length - 1);
  let y = box.y;
  return live.map(({ r, n }) => {
    const h = (room * (r.h ?? 1)) / sum, l: Look = { ...look, size: (h * 1000) / faceOf(look as Look).cap };
    const fit = fitRow(r.text, l, box.w, { open: r.open, stem: r.stem ?? o.stem });
    y += h;
    const out = { ...fit, text: r.text, x: box.x, y, h, fill: r.fill, n };
    y += gap;
    return out;
  });
};

/** A bell, 0 to 1, whose top stands at letter `pos` (may be between letters) and reaches `spread` letters to each side. */
export const wave = (i: number, pos: number, spread = 2) => {
  const t = Math.abs(i - pos) / spread;
  return t >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * t);
};

type P = [number, number];
/** Outline as closed rings of `n` points each, evenly spaced along the way. */
export const flatten = (d: string, n = 96): P[][] => {
  const rings: P[][] = [];
  let cur: P[] = [];
  for (const m of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const v = m[2]!.trim().split(/[ ,]+/).map(Number), [px, py] = cur[cur.length - 1] ?? [0, 0];
    if (m[1] === "M") { cur = [[v[0]!, v[1]!]]; rings.push(cur); }
    else if (m[1] === "L") cur.push([v[0]!, v[1]!]);
    else if (m[1] === "Q") for (let i = 1; i <= 8; i++) { const t = i / 8, q = 1 - t; cur.push([q * q * px + 2 * q * t * v[0]! + t * t * v[2]!, q * q * py + 2 * q * t * v[1]! + t * t * v[3]!]); }
    else if (m[1] === "C") for (let i = 1; i <= 8; i++) { const t = i / 8, q = 1 - t; cur.push([q ** 3 * px + 3 * q * q * t * v[0]! + 3 * q * t * t * v[2]! + t ** 3 * v[4]!, q ** 3 * py + 3 * q * q * t * v[1]! + 3 * q * t * t * v[3]! + t ** 3 * v[5]!]); }
  }
  return rings.filter((r) => r.length > 2).map((r) => {
    const pts = [...r, r[0]!], len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
    const all = len[len.length - 1]!, out: P[] = [];
    let k = 1;
    for (let i = 0; i < n; i++) {
      const s = (i / n) * all;
      while (k < len.length - 1 && len[k]! < s) k++;
      const t = (s - len[k - 1]!) / (len[k]! - len[k - 1]! || 1);
      out.push([mix(pts[k - 1]![0], pts[k]![0], t), mix(pts[k - 1]![1], pts[k]![1], t)]);
    }
    return out;
  });
};
const area = (r: P[]) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]!; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const heart = (r: P[]): P => [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length];
const turn = (a: P[], b: P[]) => {
  const ca = heart(a), cb = heart(b), n = a.length;
  let best = Infinity, k0 = 0;
  for (let k = 0; k < n; k++) {
    let s = 0;
    for (let i = 0; i < n; i += 3) { const p = a[i]!, q = b[(i + k) % n]!; s += (p[0] - ca[0] - q[0] + cb[0]) ** 2 + (p[1] - ca[1] - q[1] + cb[1]) ** 2; }
    if (s < best) { best = s; k0 = k; }
  }
  return a.map((_, i) => b[(i + k0) % n]!);
};
/** Outline half way from one shape to another. Counters are matched with counters; one that has no partner opens from, or closes to, a point. */
export const morphPath = (a: string, b: string, t: number): string => {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const A = flatten(a, 144), B = flatten(b, 144);
  const main = (rs: P[][]) => Math.sign(area(rs.reduce((m, r) => (Math.abs(area(r)) > Math.abs(area(m)) ? r : m))));
  const pick = (rs: P[][], solid: boolean) => rs.filter((r) => (Math.sign(area(r)) === main(rs)) === solid).sort((p, q) => Math.abs(area(q)) - Math.abs(area(p)));
  let out = "";
  for (const solid of [true, false]) {
    const x = pick(A, solid), y = pick(B, solid);
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      const dot = (r: P[]): P[] => { const c = heart(r); return r.map(() => c); };
      const p = x[i] ?? dot(y[i]!), e = y[i], q = e ? turn(p, area(p) * area(e) < 0 ? [...e].reverse() : e) : dot(p); // rings drawn the other way round would turn inside out
      out += p.map((v, k) => `${k ? "L" : "M"}${mix(v[0], q[k]![0], t).toFixed(2)} ${mix(v[1], q[k]![1], t).toFixed(2)}`).join("") + "Z";
    }
  }
  return out;
};
