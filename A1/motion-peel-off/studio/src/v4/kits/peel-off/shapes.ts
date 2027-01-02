import ClipperLib from "clipper-lib";
import { chance } from "./ease";
import { fit, Form, FontName, formed, Pt, typed } from "./type";

/** Outline of a sticker round 0,0. `word` is printed by itself when the shape was cut round a word; `of` names the stickers of a pile. */
export type Cut = { loops: Pt[][]; word?: { say: string; size: number; font?: FontName; track?: number }; of?: string[]; sheet?: boolean };
type XY = { X: number; Y: number };
const K = 100;
const into = (l: Pt[][]): XY[][] => l.map((p) => p.map(([x, y]) => ({ X: Math.round(x * K), Y: Math.round(y * K) })));
const back = (l: XY[][]): Pt[][] => l.map((p) => p.map((q) => [q.X / K, q.Y / K] as Pt));
const op = (kind: number, a: Pt[][], b: Pt[][] = []): Pt[][] => { const c = new ClipperLib.Clipper(), out = new ClipperLib.Paths(); c.AddPaths(into(a), ClipperLib.PolyType.ptSubject, true); if (b.length) c.AddPaths(into(b), ClipperLib.PolyType.ptClip, true); const N = ClipperLib.PolyFillType.pftNonZero; c.Execute(kind, out, N, N); return back(out); };
export const union = (a: Pt[][], b: Pt[][] = []) => op(ClipperLib.ClipType.ctUnion, a, b);
export const inter = (a: Pt[][], b: Pt[][]) => op(ClipperLib.ClipType.ctIntersection, a, b);
export const minus = (a: Pt[][], b: Pt[][]) => op(ClipperLib.ClipType.ctDifference, a, b);
/** The outline `d` px further out (or in, below 0), corners round. */
export const offset = (a: Pt[][], d: number): Pt[][] => { const c = new ClipperLib.ClipperOffset(2, 0.15 * K), out = new ClipperLib.Paths(); c.AddPaths(into(union(a)), ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon); c.Execute(out, d * K); return back(out); };
export const bounds = (loops: Pt[][]) => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const l of loops) for (const [x, y] of l) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d] as [number, number, number, number]; };

/** A label with round corners. */
export const label = (w: number, h: number, r = 40): Cut => {
  const q = Math.min(r, w / 2, h / 2), n = q < 1 ? 0 : Math.max(8, Math.round(q / 4)), c: [number, number, number][] = [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]];
  return { loops: [c.flatMap(([sx, sy, a]) => Array.from({ length: n + 1 }, (_, i): Pt => { const t = ((a + (n ? (90 * i) / n : 0)) * Math.PI) / 180; return n ? [sx * (w / 2 - q) + q * Math.cos(t), sy * (h / 2 - q) + q * Math.sin(t)] : [(sx * w) / 2, (sy * h) / 2]; }))] };
};
export const dot = (d: number): Cut => ({ loops: [Array.from({ length: 96 }, (_, i): Pt => [(d / 2) * Math.cos((i / 48) * Math.PI), (d / 2) * Math.sin((i / 48) * Math.PI)])] });
/** A band with square ends, made longer than the frame if it has to run through it. */
export const strip = (w: number, h: number): Cut => label(w, h, 0);
/** A seal with `n` soft points. */
export const burst = (d: number, n = 18, depth = 0.045): Cut => ({ loops: [Array.from({ length: n * 12 }, (_, i): Pt => { const a = (i / (n * 12)) * Math.PI * 2, r = (d / 2) * (1 - depth + depth * Math.cos(a * n)); return [r * Math.cos(a), r * Math.sin(a)]; })] });
/** Die cut round a word, `edge` px of sticker all round. The word is printed on it by itself. */
export const cut = (say: string, size: number, edge = 30, o: { font?: FontName; track?: number } = {}): Cut => { let made: Pt[][] | undefined; return { get loops() { if (made) return made; const f = o.font ?? fallback.font; const big = offset(typed(say, f, size, { track: o.track ?? fallback.track }).loops, edge); /* no holes: nobody cuts the inside of an o */ made = union(big.filter((l) => area(l) > 0)); return made; }, word: { say, size, ...o } }; };
const area = (l: Pt[]) => l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]!; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
export const fallback: { font: FontName; track: number } = { font: "gabarito", track: 0 };
/** One of the plain forms (dot ring half quarter square triangle bar bars tick cross arrow) as a sticker. */
export const form = (name: Form, size: number, edge = 0): Cut => ({ loops: edge ? offset(formed(name, size).loops, edge) : formed(name, size).loops });
/** The whole frame: a ground that can be peeled. Larger than the picture, so its edges stay out of sight until a corner comes. */
export const sheet = (w = 1080, h = 1920): Cut => ({ ...label(w, h, 0), sheet: true });
/** Stickers that were stuck on one another and come off as one. */
export const pile = (ids: string[]): Cut => ({ loops: [], of: ids });
/** A torn line from side to side of a strip along u: for tear. */
export const jag = (half: number, rough: number, seed: number, step = 9): number[] => { let v = 0; return Array.from({ length: Math.ceil((2 * half) / step) + 1 }, (_, i) => { v = v * 0.72 + (chance(i, seed) - 0.5) * rough; return v + (chance(i, seed + 9) - 0.5) * rough * 0.25; }); };
export { fit };
