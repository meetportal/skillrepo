import { Knot, Line, fromPath, through } from "./curve";
import { chance } from "./ease";
import { Form } from "./shapes";

/**
 * One line that goes from side to side and down: written rows, a snake or the rungs of a ladder, depending only on how it is laid.
 * `ys`: height of every row; a row begins and ends half way to its neighbours, at the side (x 0 or `w`), so two pieces join without a seam.
 * `rows(ys, w)` round bends; `writing`: how high each row ripples like quick handwriting (px, 0 smooth); `signs`: a row of at signs of this radius, joined, so that a list is a list of addresses; `head`: ends as a head, `[x, y]` where the nose is.
 * `rungs(ys, w)`: the same way with level rows. The sides run where the posts will stand.
 *   { id: "snake", at: 10, len: 80, waver: 0, draw: rows(YS, 860), x: 110, y: 0, becomes: [{ at: 300, len: 24, draw: rungs(EVEN, 860), x: 110, y: 0, match: lineUp(rows(YS, 860), rungs(EVEN, 860), turns(YS, 860), turns(EVEN, 860)) }] }
 */
export type MeanderOptions = { from?: number; count?: number; writing?: number[]; signs?: number[]; head?: [number, number] };
/** An at sign in one go: the small round, then the large one about it. Radius 1, heading in degrees, y down. */
const SIGN: [number, number, number][] = [[0.34, -0.08, -90], [0, -0.42, 180], [-0.36, 0, 90], [0, 0.36, 0], [0.34, 0, -88], [0.62, 0.36, 0], [1, -0.05, -90], [0, -1, 180], [-1, 0, 90], [0.1, 1, 0]];
const span = (ys: number[], o: MeanderOptions) => { const a = o.from ?? 0; return { a, b: Math.min(ys.length, a + (o.count ?? ys.length)) }; };
const between = (ys: number[], i: number) => (i <= 0 ? ys[0]! : i >= ys.length ? ys[ys.length - 1]! : (ys[i - 1]! + ys[i]!) / 2);
/** The points at the sides where one row turns into the next, for `lineUp`. */
export const turns = (ys: number[], w: number, o: MeanderOptions = {}): [number, number][] => { const { a, b } = span(ys, o); return Array.from({ length: Math.max(0, b - a - 1) }, (_, k) => [(a + k) % 2 ? 0 : w, between(ys, a + k + 1)]); };
export const rows = (ys: number[], w: number, o: MeanderOptions = {}): Form => {
  const { a, b } = span(ys, o), k: Knot[] = [];
  for (let i = a; i < b; i++) {
    const right = i % 2 === 0, y = ys[i]!, X = (u: number) => (right ? u : 1 - u) * w, rip = o.writing?.[i] ?? 0;
    k.push(i === 0 ? { x: X(0), y } : { x: X(0), y: between(ys, i), dir: 90 });
    const ring = o.signs?.[i] ?? 0;
    if (ring) {
      const n = Math.floor((w * 0.9) / (ring * 2.62)), step = (w * 0.9) / n, one = right ? SIGN : [...SIGN].reverse();
      for (let q = 0; q < n; q++) { const c = w * 0.05 + step * (right ? q + 0.5 : n - q - 0.5); for (const [x, yy, dir] of one) k.push({ x: c + x * ring, y: y + yy * ring, dir: right ? dir : dir + 180 }); }
    } else if (rip) {
      // words of three to seven strokes with a short flat way between them; heights as chance gives them, the same every time
      const step = Math.max(11, rip * 0.78), room = w * 0.86; let u = w * 0.07, n = i * 17 + 3;
      while (u < room) {
        const c = 3 + Math.floor(chance(n++, 5) * 5);
        for (let q = 0; q < c && u < room; q++, u += step * 2) { const tall = chance(n++, 9) > 0.8 ? 2.1 : 0.8 + 0.4 * chance(n, 2); k.push({ x: X((u + step * 0.35) / w), y: y - rip * tall }, { x: X((u + step) / w), y: y + rip * 0.55 }); }
        u += step * 2.6;
      }
    }
    else k.push({ x: X(0.5), y, dir: right ? 8 : 172 });
    if (i === b - 1) { if (o.head && b === ys.length) { const [hx, hy] = o.head; k.push({ x: X(1), y: y + (hy - y) * 0.42, dir: 90 }, { x: hx, y: hy, dir: right ? 184 : -4 }); } else k.push({ x: X(1), y: between(ys, i + 1), dir: 90 }); }
  }
  return k;
};
export const rungs = (ys: number[], w: number, o: MeanderOptions = {}): Form => {
  const { a, b } = span(ys, o); let d = "";
  for (let i = a; i < b; i++) { const s = i % 2 ? w : 0, y = ys[i]!; d += `${d ? "L" : "M"} ${s} ${between(ys, i)} L ${s} ${y} L ${w - s} ${y} `; if (i === b - 1 && b < ys.length) d += `L ${w - s} ${between(ys, i + 1)}`; }
  return d;
};
const shares = (d: Form, at: [number, number][]) => {
  const l: Line = typeof d === "string" ? fromPath(d) : through(d.map((p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : p) as Knot)), way = [0];
  for (let i = 1; i < l.x.length; i++) way.push(way[i - 1]! + Math.hypot(l.x[i]! - l.x[i - 1]!, l.y[i]! - l.y[i - 1]!));
  let from = 0;
  return at.map(([x, y]) => { let best = from, q = 1e9; for (let i = from; i < l.x.length; i++) { const e = Math.hypot(l.x[i]! - x, l.y[i]! - y); if (e < q) { q = e; best = i; } } from = best; return way[best]! / way[way.length - 1]!; });
};
/** `match` for a glide: point `a[i]` of the old form becomes point `b[i]` of the new one. Points in the order of the pen; give the mark `waver: 0`. */
export const lineUp = (before: Form, after: Form, a: [number, number][], b: [number, number][]): [number, number][] => { const p = shares(before, a), q = shares(after, b); return p.map((v, i) => [v, q[i]!]); };
/** The tongue of a snake: one flick and its fork. The mouth is at 0,0, looks to the right; `rot` turns it. */
export const tongue = (l: number): Form => [{ x: 0, y: 0, dir: 8 }, { x: l * 0.6, y: l * 0.02, dir: -6, corner: true }, { x: l, y: -l * 0.26, dir: -48 }, { x: l * 0.6, y: l * 0.02, lift: true }, { x: l * 1.04, y: l * 0.2, dir: 34 }];
/** At signs side by side on a base line, each in one go: `n` of radius `r`, `gap` px between their middles. The middle of the row is at 0,0, the signs stand on it. */
export const signs = (n: number, r: number, gap = r * 2.5): Form => Array.from({ length: n }, (_, i) => SIGN.map(([x, y, dir], q): Knot => ({ x: (i - (n - 1) / 2) * gap + x * r, y: y * r - r, dir, lift: q === 0 && i > 0 })).concat({ x: (i - (n - 1) / 2) * gap + 0.72 * r, y: r * 0.72 - r, dir: -38 })).flat();
