// True geometry. Pixels, y down, angles in degrees: 0 right, 90 down, 180 left, -90 up.
import pc from "polygon-clipping";

export type P = [number, number];
export type Line = [P, P];
export type Circle = [x: number, y: number, r: number];
/** A region: polygons, each an outer ring and its holes. `w` are the stroke weights it was made with, `mid` its centre. */
export type Shape = { polys: P[][][]; w: number[]; mid: P };

const RAD = Math.PI / 180;
export const polar = (x: number, y: number, r: number, angle: number): P => [x + r * Math.cos(angle * RAD), y + r * Math.sin(angle * RAD)];
export const angleOf = (from: P, to: P) => Math.atan2(to[1] - from[1], to[0] - from[0]) / RAD;
export const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const along = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const steps = (r: number, sweep = 360) => Math.max(3, Math.ceil(((Math.abs(sweep) / 360) * Math.PI) / Math.acos(1 - 0.03 / Math.max(1, r))));
const good = (name: string, ...v: number[]) => { if (v.some((q) => !Number.isFinite(q))) throw new Error(`${name}: every value must be a number, got ${v.join(", ")}`); };
export const arcPoints = (x: number, y: number, r: number, from: number, to: number): P[] => { const n = steps(r, to - from); return Array.from({ length: n + 1 }, (_, i) => polar(x, y, r, from + ((to - from) * i) / n)); };
const circle = (x: number, y: number, r: number): P[] => arcPoints(x, y, r, 0, 360).slice(0, -1);

/** Full circle. */
export const disc = (x: number, y: number, r: number): Shape => { good("disc(x, y, r)", x, y, r); return { polys: [[circle(x, y, r)]], w: [2 * r], mid: [x, y] }; };
/** Ring; r is the middle of the stroke, w its weight. */
export const ring = (x: number, y: number, r: number, w: number): Shape => { good("ring(x, y, r, w)", x, y, r, w); return { polys: [[circle(x, y, r + w / 2), ...(r > w / 2 ? [circle(x, y, r - w / 2)] : [])]], w: [w], mid: [x, y] }; };
/** Part of a ring from one angle to another (to > from: clockwise on screen). */
export const arcband = (x: number, y: number, r: number, w: number, from: number, to: number): Shape => { good("arcband(x, y, r, w, from, to)", x, y, r, w, from, to); return { polys: [[[...arcPoints(x, y, r + w / 2, from, to), ...arcPoints(x, y, Math.max(0.01, r - w / 2), to, from)]]], w: [w], mid: [x, y] }; };
/** Slice of a disc. */
export const sector = (x: number, y: number, r: number, from: number, to: number): Shape => { good("sector(x, y, r, from, to)", x, y, r, from, to); return { polys: [[[[x, y], ...arcPoints(x, y, r, from, to)]]], w: [], mid: [x, y] }; };
/** Straight stroke from a to b with flat ends. */
export const bar = (a: P, b: P, w: number): Shape => { good("bar([x, y], [x, y], w)", a[0], a[1], b[0], b[1], w); const l = dist(a, b) || 1, nx = (-(b[1] - a[1]) / l) * (w / 2), ny = ((b[0] - a[0]) / l) * (w / 2); return { polys: [[[[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]]], w: [w], mid: along(a, b, 0.5) }; };
/** Rectangle from its top left corner. */
export const box = (x: number, y: number, w: number, h: number): Shape => { good("box(x, y, w, h)", x, y, w, h); return { polys: [[[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]]], w: [], mid: [x + w / 2, y + h / 2] }; };
export const poly = (points: P[]): Shape => ({ polys: [[points]], w: [], mid: centre(points) });
const centre = (p: P[]): P => [(Math.min(...p.map((q) => q[0])) + Math.max(...p.map((q) => q[0]))) / 2, (Math.min(...p.map((q) => q[1])) + Math.max(...p.map((q) => q[1]))) / 2];
const back = (m: pc.MultiPolygon, from: Shape[]): Shape => ({ polys: m.map((p) => p.map((r) => r.slice(0, -1) as P[])), w: [...new Set(from.flatMap((s) => s.w))], mid: m.length ? centre(m.flatMap((p) => p[0] as P[])) : from[0]!.mid });
/** All of them as one region. */
export const join = (a: Shape, ...b: Shape[]): Shape => back(pc.union(a.polys as pc.Geom, ...(b.map((s) => s.polys) as pc.Geom[])), [a, ...b]);
/** a without the others. */
export const cut = (a: Shape, ...b: Shape[]): Shape => back(pc.difference(a.polys as pc.Geom, ...(b.map((s) => s.polys) as pc.Geom[])), [a, ...b]);
/** Only what all have in common. */
export const common = (a: Shape, ...b: Shape[]): Shape => back(pc.intersection(a.polys as pc.Geom, ...(b.map((s) => s.polys) as pc.Geom[])), [a, ...b]);
export const shift = (s: Shape, dx: number, dy: number): Shape => ({ ...s, polys: s.polys.map((p) => p.map((r) => r.map(([x, y]) => [x + dx, y + dy] as P))), mid: [s.mid[0] + dx, s.mid[1] + dy] });
/** Turned (degrees) and scaled about a point, its middle if none is given. */
export const turn = (s: Shape, rot: number, k = 1, about: P = s.mid): Shape => { const c = Math.cos(rot * RAD) * k, n = Math.sin(rot * RAD) * k, g = ([x, y]: P): P => [about[0] + (x - about[0]) * c - (y - about[1]) * n, about[1] + (x - about[0]) * n + (y - about[1]) * c]; return { polys: s.polys.map((p) => p.map((r) => r.map(g))), w: s.w.map((q) => q * k), mid: g(s.mid) }; };
export const bounds = (s: Shape): [number, number, number, number] => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const p of s.polys) for (const [x, y] of p[0]!) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
export const toPath = (s: Shape) => s.polys.map((p) => p.map((r) => "M" + r.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L") + "Z").join("")).join("");

const isLine = (a: Line | Circle): a is Line => Array.isArray(a[0]);
/** Crossings of two lines, a line and a circle or two circles. Lines count as endless. Sorted left to right, then top to bottom; empty if they miss. */
export const meet = (a: Line | Circle, b: Line | Circle): P[] => {
  let out: P[] = [];
  if (isLine(a) && isLine(b)) {
    const [p, q] = a, [r, s] = b, d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]);
    if (Math.abs(d) > 1e-9) out = [along(p, q, ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d)];
  } else if (isLine(a) || isLine(b)) {
    const [p, q] = (isLine(a) ? a : b) as Line, [x, y, r] = (isLine(a) ? b : a) as Circle, l = dist(p, q), t = ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / (l * l), m = along(p, q, t), h = r * r - dist(m, [x, y]) ** 2;
    if (h > -1e-6) { const k = Math.sqrt(Math.max(0, h)) / l; out = k < 1e-4 ? [m] : [along(p, q, t - k), along(p, q, t + k)]; }
  } else {
    const [x, y, r] = a, [u, v, s] = b, d = dist([x, y], [u, v]), m = (r * r - s * s + d * d) / (2 * d), h = r * r - m * m;
    if (d > 1e-9 && h > -1e-3 * r) { const c = along([x, y], [u, v], m / d), k = Math.sqrt(Math.max(0, h)) / d; out = k < 1e-4 ? [c] : [[c[0] - (v - y) * k, c[1] + (u - x) * k], [c[0] + (v - y) * k, c[1] - (u - x) * k]]; }
  }
  return out.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
};
/** The two points where lines from a point touch a circle. */
export const tangents = (from: P, [x, y, r]: Circle): P[] => { const d = dist(from, [x, y]); if (d <= r) return []; const a = angleOf([x, y], from), k = Math.acos(r / d) / RAD; return [polar(x, y, r, a - k), polar(x, y, r, a + k)]; };
/** Lines that touch two circles: "outer" like a belt, "inner" crossing between them. Each is [point on the first, point on the second]. */
export const bridges = (a: Circle, b: Circle, kind: "outer" | "inner" = "outer"): Line[] => {
  const d = dist([a[0], a[1]], [b[0], b[1]]), s = kind === "outer" ? a[2] - b[2] : a[2] + b[2]; if (d < Math.abs(s)) return [];
  const base = angleOf([a[0], a[1]], [b[0], b[1]]), k = Math.acos(s / d) / RAD;
  return [-1, 1].map((q) => [polar(a[0], a[1], a[2], base + q * k), polar(b[0], b[1], b[2], base + q * k + (kind === "outer" ? 0 : 180))] as Line);
};
/** The circle of radius r that touches both arms of the corner p, q, s (q is the corner), and the points where it touches. */
export const fillet = (p: P, q: P, s: P, r: number): { circle: Circle; from: P; to: P } => { const a = angleOf(q, p), b = angleOf(q, s), h = ((((b - a) % 360) + 540) % 360) - 180, t = r / Math.tan((Math.abs(h) / 2) * RAD), c = polar(q[0], q[1], r / Math.sin((Math.abs(h) / 2) * RAD), a + h / 2); return { circle: [c[0], c[1], r], from: polar(q[0], q[1], t, a), to: polar(q[0], q[1], t, b) }; };
/** Parallel line, d to the right of its direction on screen. */
export const beside = ([a, b]: Line, d: number): Line => { const l = dist(a, b), nx = (-(b[1] - a[1]) / l) * d, ny = ((b[0] - a[0]) / l) * d; return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny]]; };
/** Where the middle of a moving ball of radius r stands when it touches `target`; null if it goes past. */
export const contact = (from: P, angle: number, r: number, target: Circle): P | null => { const d = polar(0, 0, 1, angle), vx = target[0] - from[0], vy = target[1] - from[1], t = vx * d[0] + vy * d[1], h = (r + target[2]) ** 2 - (vx * vx + vy * vy - t * t); return t < 0 || h < 0 ? null : [from[0] + d[0] * (t - Math.sqrt(h)), from[1] + d[1] * (t - Math.sqrt(h))]; };
/** After that hit, two balls of equal weight: `hit` is where the struck one goes (line of centres), `self` where the first one goes, `share` of the speed given on, `at` the touching point. */
export const after = (from: P, angle: number, r: number, target: Circle): { ball: P; at: P; hit: number; self: number; share: number } | null => { const c = contact(from, angle, r, target); if (!c) return null; const hit = angleOf(c, [target[0], target[1]]), d = ((((hit - angle) % 360) + 540) % 360) - 180; return { ball: c, at: polar(c[0], c[1], r, hit), hit, self: hit - 90 * (Math.sign(d) || 1), share: Math.cos(d * RAD) }; };
