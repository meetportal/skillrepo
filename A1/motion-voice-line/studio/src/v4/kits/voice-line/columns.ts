import { Glyph } from "./film";
import { P2 } from "./forms";

type Seg = [number, number, number, number];
const cache = new Map<string, Seg[]>();
/** Outline of a letter as short straight pieces, in its own pixels. */
export const segsOf = (d: string): Seg[] => {
  const hit = cache.get(d); if (hit) return hit;
  const out: Seg[] = []; let p: P2 = [0, 0], m: P2 = [0, 0];
  const line = (q: P2) => { out.push([p[0], p[1], q[0], q[1]]); p = q; };
  for (const [, op, rest] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const n = (rest!.match(/-?[\d.]+/g) ?? []).map(Number), a = p;
    if (op === "M") { p = m = [n[0]!, n[1]!]; }
    else if (op === "L") line([n[0]!, n[1]!]);
    else if (op === "Q") for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; line([u * u * a[0] + 2 * u * t * n[0]! + t * t * n[2]!, u * u * a[1] + 2 * u * t * n[1]! + t * t * n[3]!]); }
    else if (op === "C") for (let i = 1; i <= 10; i++) { const t = i / 10, u = 1 - t; line([u ** 3 * a[0] + 3 * u * u * t * n[0]! + 3 * u * t * t * n[2]! + t ** 3 * n[4]!, u ** 3 * a[1] + 3 * u * u * t * n[1]! + 3 * u * t * t * n[3]! + t ** 3 * n[5]!]); }
    else line(m);
  }
  cache.set(d, out); return out;
};
const spanCache = new Map<string, [number, number][]>();
/** The inked stretches of a letter on one upright line x, top to bottom. */
export const spansAt = (g: Glyph, x: number): [number, number][] => {
  const key = g.d + "|" + x.toFixed(1), hit = spanCache.get(key); if (hit) return hit;
  const c = segsOf(g.d).filter(([a, , b]) => a <= x !== b <= x).map(([x0, y0, x1, y1]) => ({ y: y0 + ((x - x0) / (x1 - x0)) * (y1 - y0), d: x1 > x0 ? 1 : -1 })).sort((a, b) => a.y - b.y), out: [number, number][] = [];
  let w = 0, from = 0;
  for (const q of c) { if (w === 0) from = q.y; w += q.d; if (w === 0 && q.y - from > 0.5) { const l = out[out.length - 1]; if (l && from - l[1] < 0.6) l[1] = q.y; else out.push([from, q.y]); } }
  spanCache.set(key, out); return out;
};
