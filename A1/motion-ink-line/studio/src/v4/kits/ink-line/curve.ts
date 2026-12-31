import { parsePath, reduceInstructions } from "@remotion/paths";

/** A point the pen goes through. `dir`: heading there in degrees (0 right, 90 up in a hand, 90 down on the page). `corner`: the pen turns sharply there, `dir` is then the heading it arrives with. `lift`: the pen leaves the paper before it. */
export type Knot = { x: number; y: number; dir?: number; corner?: boolean; lift?: boolean };
/** One stroke or several, evenly sampled. `up[i]` is true where the pen is in the air between i-1 and i. */
export type Line = { x: number[]; y: number[]; up: boolean[] };
type Cubic = [number, number, number, number, number, number, number, number];

const wrap = (a: number) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const rho = (a: number, b: number) => {
  const sa = Math.sin(a), sb = Math.sin(b), ca = Math.cos(a), cb = Math.cos(b);
  return (2 + Math.SQRT2 * (sa - sb / 16) * (sb - sa / 16) * (ca - cb)) / (3 * (1 + 0.5 * (Math.sqrt(5) - 1) * ca + 0.5 * (3 - Math.sqrt(5)) * cb));
};
/** One smooth piece through knots (Hobby's curve, the one of Metafont): only the two ends and knots with `dir` have a fixed heading. */
const smooth = (k: Knot[]): Cubic[] => {
  if (k.length === 2 && k[0]!.dir === undefined && k[1]!.dir === undefined) { const [p, q] = [k[0]!, k[1]!], a = (q.x - p.x) / 3, b = (q.y - p.y) / 3; return [[p.x, p.y, p.x + a, p.y + b, q.x - a, q.y - b, q.x, q.y]]; }
  const n = k.length - 1, d: number[] = [], h: number[] = [], out: Cubic[] = [];
  for (let i = 0; i < n; i++) { d[i] = Math.hypot(k[i + 1]!.x - k[i]!.x, k[i + 1]!.y - k[i]!.y) || 1e-6; h[i] = Math.atan2(k[i + 1]!.y - k[i]!.y, k[i + 1]!.x - k[i]!.x); }
  // unknown: heading offset theta[i] from chord i. Solve the mock curvature equations by a small dense-free sweep (tridiagonal).
  const A = new Array(n + 1).fill(0), B = new Array(n + 1).fill(1), C = new Array(n + 1).fill(0), D = new Array(n + 1).fill(0);
  const psi = (i: number) => (i > 0 && i < n ? wrap(h[i]! - h[i - 1]!) : 0), rad = Math.PI / 180;
  for (let i = 0; i <= n; i++) {
    const p = k[i]!;
    if (p.dir !== undefined) D[i] = i < n ? wrap(p.dir * rad - h[i]!) : wrap(p.dir * rad - h[n - 1]!);
    else if (i === 0) { C[0] = 1; D[0] = -psi(1); }
    else if (i === n) { A[n] = 1; D[n] = 0; }
    else { const a = 1 / d[i - 1]!, c = 1 / d[i]!; A[i] = a; B[i] = 2 * a + 2 * c; C[i] = c; D[i] = -2 * a * psi(i) - (i + 1 < n ? c * psi(i + 1) : 0); }
  }
  // the last heading is measured from the last chord, so its phi is minus itself
  for (let i = 1; i <= n; i++) { const m = A[i] / B[i - 1]; B[i] -= m * C[i - 1]; D[i] -= m * D[i - 1]; }
  const t: number[] = []; t[n] = D[n] / B[n];
  for (let i = n - 1; i >= 0; i--) t[i] = (D[i] - C[i] * t[i + 1]!) / B[i];
  for (let i = 0; i < n; i++) {
    const a = t[i]!, b = i + 1 === n ? -t[n]! : wrap(-psi(i + 1) - t[i + 1]!), p = k[i]!, q = k[i + 1]!;
    const u = Math.min(1.6, Math.abs(rho(a, b))) * d[i]!, v = Math.min(1.6, Math.abs(rho(b, a))) * d[i]!, ha = h[i]! + a, hb = h[i]! - b;
    out.push([p.x, p.y, p.x + u * Math.cos(ha), p.y + u * Math.sin(ha), q.x - v * Math.cos(hb), q.y - v * Math.sin(hb), q.x, q.y]);
  }
  return out;
};
const flat = (c: Cubic, step: number, into: Line, first: boolean, lift: boolean) => {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = c;
  const len = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2), n = Math.max(2, Math.ceil(len / step));
  for (let i = first ? 0 : 1; i <= n; i++) {
    const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, e = 3 * u * t * t, g = t * t * t;
    into.x.push(a * x0 + b * x1 + e * x2 + g * x3); into.y.push(a * y0 + b * y1 + e * y2 + g * y3); into.up.push(first && i === 0 && lift);
  }
};
/** Knots to a sampled line. */
export const through = (knots: Knot[], step = 2): Line => {
  const line: Line = { x: [], y: [], up: [] };
  let run: Knot[] = [], lifted = false, fresh = true;
  const close = () => {
    if (run.length === 1) { const p = run[0]!; run.push({ x: p.x + 0.5, y: p.y }); }
    if (run.length > 1) smooth(run).forEach((c, i) => flat(c, step, line, fresh && i === 0, lifted));
    fresh = false;
  };
  knots.forEach((p, i) => {
    if (p.corner && !run.length) p = { x: p.x, y: p.y };
    if (p.lift && i) { close(); run = [p]; fresh = true; lifted = true; return; }
    run.push(p);
    if (p.corner && run.length > 1) { close(); run = [{ x: p.x, y: p.y }]; }
  });
  if (run.length > 1 || fresh) close();
  return line;
};
/** An SVG path to a sampled line; every M lifts the pen. */
export const fromPath = (d: string, step = 2): Line => {
  const line: Line = { x: [], y: [], up: [] };
  let x = 0, y = 0, sx = 0, sy = 0, fresh = true, any = false;
  const go = (c: Cubic) => { flat(c, step, line, fresh, any); fresh = false; any = true; x = c[6]; y = c[7]; };
  const straight = (a: number, b: number) => { if (Math.hypot(a - x, b - y) > 1e-6) go([x, y, x + (a - x) / 3, y + (b - y) / 3, x + (2 * (a - x)) / 3, y + (2 * (b - y)) / 3, a, b]); };
  for (const i of reduceInstructions(parsePath(d))) {
    if (i.type === "M") { x = sx = i.x; y = sy = i.y; fresh = true; }
    else if (i.type === "L") straight(i.x, i.y);
    else if (i.type === "C") go([x, y, i.cp1x, i.cp1y, i.cp2x, i.cp2y, i.x, i.y]);
    else if (i.type === "Z") straight(sx, sy);
  }
  if (!line.x.length) throw new Error(`draw: the path "${d.slice(0, 40)}" has nothing to draw. Use "M 0 0 L 100 0", a shape of the kit, or knots [[0, 0], [100, 0]].`);
  return line;
};
export const place = (l: Line, x: number, y: number, s = 1, rot = 0): Line => {
  const c = Math.cos((rot * Math.PI) / 180) * s, q = Math.sin((rot * Math.PI) / 180) * s;
  return { x: l.x.map((v, i) => x + v * c - l.y[i]! * q), y: l.y.map((v, i) => y + l.x[i]! * q + v * c), up: l.up };
};
/** Lines one after the other; the pen lifts between them unless they touch. */
export const chain = (...ls: Line[]): Line => {
  const o: Line = { x: [], y: [], up: [] };
  for (const l of ls) l.x.forEach((v, i) => { const n = o.x.length; o.x.push(v); o.y.push(l.y[i]!); o.up.push(i === 0 && n ? Math.hypot(v - o.x[n - 1]!, l.y[i]! - o.y[n - 1]!) > 1.5 : l.up[i]!); });
  return o;
};
export const boxOf = (l: Line): [number, number, number, number] => {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (let i = 0; i < l.x.length; i++) { a = Math.min(a, l.x[i]!); c = Math.max(c, l.x[i]!); b = Math.min(b, l.y[i]!); d = Math.max(d, l.y[i]!); }
  return [a, b, c, d];
};
