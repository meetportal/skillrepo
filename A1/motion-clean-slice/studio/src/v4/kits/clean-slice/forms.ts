import { Pt, Ring, Solid } from "./geom";
/** A form round 0,0. `w` and `h` are what `at` of a cut counts from. */
export type Form = { w: number; h: number; solids: Solid[] };
const arc = (r: number, a: number, b: number, cx = 0, cy = 0, n = Math.max(12, Math.ceil(Math.abs(b - a) * Math.sqrt(r) * 1.3))): Ring => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [cx + r * Math.cos(t), cy + r * Math.sin(t)] as Pt; });
const T = Math.PI * 2;
export const rect = (w: number, h: number): Form => ({ w, h, solids: [[[[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]]] });
export const bar = rect;
/** The whole picture as one slab, far larger than the screen so that its parts can move away. Cuts count from the picture, 0 top, 1 bottom. */
export const frame = (): Form => ({ w: 1080, h: 1920, solids: rect(5200, 5800).solids });
/** A ground that comes from above and ends on a level edge at screen height `edge` (with the body at y 960). Steep cuts let its parts drop, and one sees how far each has come. */
export const slab = (edge: number): Form => ({ w: 1080, h: 1920, solids: [[[[-3000, -5000], [3000, -5000], [3000, edge - 960], [-3000, edge - 960]]]] });
export const disc = (r: number): Form => ({ w: 2 * r, h: 2 * r, solids: [[arc(r, 0, T).slice(0, -1)]] });
export const ring = (r: number, w: number): Form => ({ w: 2 * r, h: 2 * r, solids: [[arc(r, 0, T).slice(0, -1), arc(r - w, 0, T).slice(0, -1).reverse()]] });
export const pill = (w: number, h: number): Form => ({ w, h, solids: [[[...arc(h / 2, -T / 4, T / 4, w / 2 - h / 2), ...arc(h / 2, T / 4, (3 * T) / 4, -w / 2 + h / 2)]]] });
/** Any closed form without holes: corners in order, 0,0 is its middle. */
export const poly = (...pts: Pt[]): Form => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2; return { w, h, solids: [[pts.map(([x, y]) => [x - cx, y - cy] as Pt)]] }; };
/** The same form n times side by side (or under each other) with a gap. */
export const row = (f: Form, n: number, gap: number, down = false): Form => {
  const s = (down ? f.h : f.w) + gap, all = n * s - gap;
  return { w: down ? f.w : all, h: down ? all : f.h, solids: Array.from({ length: n }, (_, i) => { const o = i * s - all / 2 + (down ? f.h : f.w) / 2; return f.solids.map((q) => q.map((r) => r.map(([x, y]) => (down ? [x, y + o] : [x + o, y]) as Pt))); }).flat() };
};
