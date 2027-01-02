/** Every block of a sign is one closed outline: corners with a radius, in grid units (-16 to 16, y down). Nothing is stroked, so everything can become everything. */
export type Pt = [x: number, y: number, r?: number];
export type InkName = "ink" | "paper" | "ground" | "accent";
/** p is the outline, hole an opening in it. */
export type Part = { p: Pt[]; hole?: Pt[]; ink?: InkName };
export type Sign = Record<string, Part>;
/** The family: two weights, one gap, one corner, one bend. */
export const HEAVY = 6, LIGHT = 3, GAP = 1.5, CORNER = 1.5, BEND = 5;

const rot90 = ([x, y, r]: Pt, n: number): Pt => { let a = x, b = y; for (let i = 0; i < ((n % 4) + 4) % 4; i++) [a, b] = [-b, a]; return [a, b, r]; };
export const area = (p: Pt[]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]!; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
/** All outlines run clockwise on the screen. */
export const wind = (p: Pt[]) => (area(p) < 0 ? [...p].reverse() : p);

/** A solid from its corners; r rounds all corners that have no radius of their own. */
export const solid = (p: Pt[], ink: InkName = "ink", r = 0): Part => ({ p: wind(p.map(([x, y, q]): Pt => [x, y, q ?? r])), ink });
/** A block by its edges: left, top, right, bottom. */
export const block = (x0: number, y0: number, x1: number, y1: number, r = 0, ink: InkName = "ink"): Part => solid([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], ink, r);
export const disc = (x: number, y: number, r: number, ink: InkName = "ink"): Part => block(x - r, y - r, x + r, y + r, r, ink);
/** The one wedge of the family: a solid triangle that points "right" "left" "up" "down" with its point at x, y. */
export const wedge = (x: number, y: number, dir: "right" | "down" | "left" | "up" = "right", half = 11, deep = 11, ink: InkName = "ink"): Part => {
  const n = { right: 0, down: 1, left: 2, up: 3 }[dir];
  return solid(([[-deep, -half], [0, 0], [-deep, half]] as Pt[]).map((q) => { const [a, b] = rot90(q, n); return [a + x, b + y]; }), ink);
};
/** A bar with flat ends along points; a radius at a point bends it (radius of its middle line). */
export const bar = (pts: Pt[], w = HEAVY, ink: InkName = "ink"): Part => {
  const side = (s: number): Pt[] => pts.map((b, i) => {
    const a = pts[i - 1], c = pts[i + 1], n = (p: Pt, q: Pt) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l] as const; };
    const u = a ? n(a, b) : n(b, c!), v = c ? n(b, c) : u, k = 1 + u[0] * v[0] + u[1] * v[1], h = (s * w) / 2;
    const turn = u[0] * v[1] - u[1] * v[0];
    return [b[0] + (h * (u[0] + v[0])) / k, b[1] + (h * (u[1] + v[1])) / k, b[2] ? Math.max(0, b[2] - Math.sign(turn) * h) : 0];
  });
  return { p: wind([...side(1), ...side(-1).reverse()]), ink };
};
/** A frame or a ring round a middle: half width, half height (outside), weight, outer radius (half the width makes a ring). */
export const frame = (x: number, y: number, hw: number, hh: number, w = HEAVY, r = CORNER, ink: InkName = "ink"): Part => ({ ...block(x - hw, y - hh, x + hw, y + hh, r, ink), hole: block(x - hw + w, y - hh + w, x + hw - w, y + hh - w, Math.max(0, r - w)).p });
export const ring = (x: number, y: number, r: number, w = HEAVY, ink: InkName = "ink") => frame(x, y, r, r, w, r, ink);

const map = (q: Part, f: (p: Pt) => Pt, mirror = false): Part => { const g = (p: Pt[]) => (mirror ? p.map(f).reverse() : p.map(f)); return { ...q, p: g(q.p), ...(q.hole ? { hole: g(q.hole) } : {}) }; };
export const shift = (q: Part, dx: number, dy: number) => map(q, ([x, y, r]) => [x + dx, y + dy, r]);
export const turn = (q: Part, deg: number, cx = 0, cy = 0) => { const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180); return map(q, ([x, y, r]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c, r]); };
export const mirror = (q: Part) => map(q, ([x, y, r]) => [-x, y, r], true);
export const all = (s: Sign, f: (q: Part) => Part): Sign => Object.fromEntries(Object.entries(s).map(([k, q]) => [k, f(q)]));

export const center = (p: Pt[]) => {
  const A = area(p); if (Math.abs(A) < 1e-6) return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length] as const;
  let x = 0, y = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]!, k = a[0] * b[1] - b[0] * a[1]; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; });
  return [x / (6 * A), y / (6 * A)] as const;
};
export const bounds = (ps: Pt[][]) => { const q = ps.flat(); return { x0: Math.min(...q.map((v) => v[0])), y0: Math.min(...q.map((v) => v[1])), x1: Math.max(...q.map((v) => v[0])), y1: Math.max(...q.map((v) => v[1])) }; };

/** What a radius really is where two corners are close: how far the arc takes of both sides, and the radius that fits. */
const corners = (p: Pt[]) => {
  const n = p.length, len: number[] = [], tan: number[] = [], sw: number[] = [];
  for (let i = 0; i < n; i++) { const a = p[i]!, b = p[(i + 1) % n]!; len.push(Math.hypot(b[0] - a[0], b[1] - a[1])); }
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n]!, b = p[i]!, c = p[(i + 1) % n]!, l0 = len[(i - 1 + n) % n]!, l1 = len[i]!;
    if (!(b[2]! > 0.01) || l0 < 1e-4 || l1 < 1e-4) { tan.push(0); sw.push(0); continue; }
    const ux = (b[0] - a[0]) / l0, uy = (b[1] - a[1]) / l0, vx = (c[0] - b[0]) / l1, vy = (c[1] - b[1]) / l1;
    const t = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    if (Math.abs(t) < 0.02 || Math.abs(t) > 3.1) { tan.push(0); sw.push(0); continue; }
    tan.push(b[2]! * Math.tan(Math.abs(t) / 2)); sw.push(t);
  }
  const k = tan.map((v, i) => { if (!v) return 1; const pre = (i - 1 + n) % n, nx = (i + 1) % n; return Math.min(1, len[pre]! / (tan[pre]! + v), len[i]! / (v + tan[nx]!)); });
  return { len, sw, tan: tan.map((v, i) => v * k[i]!), r: p.map((q, i) => (q[2] ?? 0) * k[i]!) };
};
/** A corner as several corners that together draw the same arc (or stand on the same point). */
export const splitCorners = (p: Pt[], times: number[]): Pt[] => {
  const n = p.length, c = corners(p);
  return p.flatMap((b, i): Pt[] => {
    const k = times[i]!; if (k <= 1) return [b];
    const a = p[(i - 1 + n) % n]!, l = c.len[(i - 1 + n) % n]!, v = c.tan[i]!, r = c.r[i]!, th = c.sw[i]!;
    if (v < 1e-3) return Array.from({ length: k }, () => [b[0], b[1], b[2] ?? 0] as Pt);
    const q = r * Math.tan(Math.abs(th) / (2 * k)); let ang = Math.atan2(b[1] - a[1], b[0] - a[0]), x = b[0] - ((b[0] - a[0]) / l) * v + Math.cos(ang) * q, y = b[1] - ((b[1] - a[1]) / l) * v + Math.sin(ang) * q;
    return Array.from({ length: k }, (_, j) => { if (j) { ang += th / k; x += Math.cos(ang) * 2 * q; y += Math.sin(ang) * 2 * q; } return [x, y, r] as Pt; });
  });
};
/** The outline as an SVG path with true arcs in the corners. A radius that does not fit is made smaller, never bent. */
export const pathOf = (p: Pt[], hole?: Pt[]): string => {
  const n = p.length, { len, sw, tan, r: fit } = corners(p);
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n]!, b = p[i]!, c = p[(i + 1) % n]!, v = tan[i]!;
    const F = (q: number) => q.toFixed(3);
    if (v < 1e-3) { d += `${i ? "L" : "M"}${F(b[0])} ${F(b[1])}`; continue; }
    const l0 = len[(i - 1 + n) % n]!, l1 = len[i]!, r = fit[i]!;
    d += `${i ? "L" : "M"}${F(b[0] - ((b[0] - a[0]) / l0) * v)} ${F(b[1] - ((b[1] - a[1]) / l0) * v)}A${F(r)} ${F(r)} 0 0 ${sw[i]! > 0 ? 1 : 0} ${F(b[0] + ((c[0] - b[0]) / l1) * v)} ${F(b[1] + ((c[1] - b[1]) / l1) * v)}`;
  }
  return d + "Z" + (hole ? pathOf([...hole].reverse()) : "");
};
