import { clamp, glide, hand, lin, mix, move, settle, soft } from "./ease";

/** x, y is the centre. r is the corner radius; "full" makes a pill or a circle. */
export type Form = { x: number; y: number; w: number; h: number; r: number; fill: string; o: number;
  /** how far it stands off the ground: 1 at rest, 0.3 sunk or switched off, 1.5 raised */
  lift?: number };
export type Curve = "move" | "settle" | "glide" | "soft" | "hand" | "cut";
export type FormKey = { at: number; x?: number; y?: number; w?: number; h?: number; r?: number | "full"; fill?: string; o?: number; lift?: number; len?: number; curve?: Curve };

const CURVE: Record<Curve, (f: number, at: number, len?: number) => number> = {
  move, settle, glide, soft, hand: (f, at, len = 20) => hand(f, at, at + len), cut: (f, at) => (f >= at ? 1 : 0),
};
export const curveOf = (k: { at: number; len?: number; curve?: Curve }, f: number, fallback: Curve = "move") => CURVE[k.curve ?? fallback](f, k.at, k.len);

/* Colours are mixed in OKLab, so that halfway between two hues is not grey. */
const toLab = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s] as const;
};
export const tint = (a: string, b: string, t: number) => {
  if (t <= 0.0005 || a === b) return a;
  if (t >= 0.9995) return b;
  const p = toLab(a), q = toLab(b), [L, A, B] = [0, 1, 2].map((i) => mix(p[i]!, q[i]!, t)) as [number, number, number];
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return "#" + rgb.map((c) => Math.round(255 * clamp(c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(Math.max(c, 0), 1 / 2.4) - 0.055)).toString(16).padStart(2, "0")).join("");
};
export const light = (hex: string) => toLab(hex)[0];
/** WCAG contrast of two colours. */
export const contrast = (a: string, b: string) => {
  const y = (h: string) => [16, 8, 0].reduce((sum, s, i) => { const c = ((parseInt(h.slice(1), 16) >> s) & 255) / 255; return sum + [0.2126, 0.7152, 0.0722][i]! * (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)); }, 0);
  const [p, q] = [y(a), y(b)].sort((m, n) => n - m) as [number, number];
  return (p + 0.05) / (q + 0.05);
};

/** The form at a frame. A key names only what changes; a move that is cut short flows into the next one without a jump. */
export const formAt = (f: number, keys: FormKey[], colour: (name: string) => string): Form => {
  const k0 = keys[0]!;
  const rad = (r: number | "full" | undefined, w: number, h: number) => (r === "full" || r === undefined ? Math.min(w, h) / 2 : Math.min(r, w / 2, h / 2));
  let rule: number | "full" = k0.r ?? "full";
  let to = { x: k0.x ?? 540, y: k0.y ?? 820, w: k0.w ?? 600, h: k0.h ?? 180 };
  let cur: Form = { ...to, r: rad(rule, to.w, to.h), fill: colour(k0.fill ?? "body"), o: k0.o ?? 1, lift: k0.lift ?? 1 };
  for (const k of keys.slice(1)) {
    if (f < k.at) break;
    const t = curveOf(k, f);
    to = { x: k.x ?? to.x, y: k.y ?? to.y, w: k.w ?? to.w, h: k.h ?? to.h };
    rule = k.r ?? rule;
    cur = {
      x: mix(cur.x, to.x, t), y: mix(cur.y, to.y, t), w: Math.max(2, mix(cur.w, to.w, t)), h: Math.max(2, mix(cur.h, to.h, t)),
      r: Math.max(0, mix(cur.r, rad(rule, to.w, to.h), t)), fill: k.fill ? tint(cur.fill, colour(k.fill), clamp(t)) : cur.fill, o: k.o === undefined ? cur.o : mix(cur.o, k.o, clamp(t)), lift: k.lift === undefined ? cur.lift : mix(cur.lift ?? 1, k.lift, clamp(t)),
    };
  }
  return cur;
};

type Shape = { w: number; h: number; r: number };
/** A corner whose curvature starts from nothing: it uses half as much edge again as a circle of the same radius, as far as there is room. */
const corner = ({ w, h, r }: Shape) => {
  const q = clamp(r, 0.01, Math.min(w, h) / 2);
  // A pill has no room on its short side, so its long side may only take a little: 1.5 there looks like a barrel.
  const roomA = clamp((w / 2 / q - 1) * 2), roomB = clamp((h / 2 / q - 1) * 2);
  const a = Math.min(w / 2, q * (1 + roomA * mix(0.05, 0.5, roomB))), b = Math.min(h / 2, q * (1 + roomB * mix(0.05, 0.5, roomA)));
  const e = clamp((0.2929 * q) / Math.sqrt(a * b), 0.02, 0.2929);
  return { a, b, n: Math.log(0.5) / Math.log(1 - e) };
};
/** The edge as points, clockwise from the top middle, centred on 0, 0. */
export const edgeOf = (s: Shape, steps = 40): [number, number][] => {
  const { a, b, n } = corner(s), out: [number, number][] = [], X = s.w / 2 - a, Y = s.h / 2 - b;
  const arc: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const th = (i / steps) * (Math.PI / 2); // from the top (0, b) to the side (a, 0)
    arc.push([a * Math.pow(Math.sin(th), 2 / n), b * Math.pow(Math.cos(th), 2 / n)]);
  }
  out.push([0, -s.h / 2]);
  arc.forEach(([p, q]) => out.push([X + p, -Y - q]));
  [...arc].reverse().forEach(([p, q]) => out.push([X + p, Y + q]));
  arc.forEach(([p, q]) => out.push([-X - p, Y + q]));
  [...arc].reverse().forEach(([p, q]) => out.push([-X - p, -Y - q]));
  out.push([0, -s.h / 2]);
  return out;
};
const line = (p: [number, number][]) => "M" + p.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L");
const cache = new Map<string, string>();
export const pathOf = (s: Shape) => {
  const key = `${s.w.toFixed(2)} ${s.h.toFixed(2)} ${s.r.toFixed(2)}`;
  let d = cache.get(key);
  if (!d) { if (cache.size > 3000) cache.clear(); d = line(edgeOf(s)) + "Z"; cache.set(key, d); }
  return d;
};
/** A stretch of the edge, 0 to 1 of the way round from the top middle, drawn at an even speed. May run past 1. */
export const stretchOf = (s: Shape, from: number, to: number) => {
  const p = edgeOf(s), at = [0];
  for (let i = 1; i < p.length; i++) at.push(at[i - 1]! + Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1]));
  const L = at[at.length - 1]!;
  const point = (d: number): [number, number] => {
    const q = ((d % L) + L) % L; let i = 1;
    while (i < at.length - 1 && at[i]! < q) i++;
    const t = (q - at[i - 1]!) / Math.max(0.0001, at[i]! - at[i - 1]!);
    return [mix(p[i - 1]![0], p[i]![0], t), mix(p[i - 1]![1], p[i]![1], t)];
  };
  const a = from * L, b = to * L, n = Math.max(2, Math.ceil((b - a) / 5));
  return b - a < 0.5 ? "" : line(Array.from({ length: n + 1 }, (_, i) => point(a + ((b - a) * i) / n)));
};

/** Distance of a point from the edge of a form, exact on the edge itself. */
export const far = (f: Form) => {
  const { a, b, n } = corner(f);
  const F = (x: number, y: number) => {
    const p = Math.max(0, (Math.abs(x - f.x) - f.w / 2 + a) / a), q = Math.max(0, (Math.abs(y - f.y) - f.h / 2 + b) / b);
    return Math.pow(Math.pow(p, n) + Math.pow(q, n), 1 / n) - 1;
  };
  return (x: number, y: number) => {
    const v = F(x, y), gx = (F(x + 0.5, y) - F(x - 0.5, y)), gy = (F(x, y + 0.5) - F(x, y - 0.5)), g = Math.hypot(gx, gy);
    return g < 0.0005 ? v * Math.min(a, b) : v / g;
  };
};
/** Two forms in one outline, joined by a neck while they are near each other. `k` is how far the neck reaches, 0 for none. */
export const joinOf = (A: Form, B: Form, reach: number) => {
  // The deeper one form sits in the other, the less the neck may swell it.
  const deep = Math.min((A.w + B.w) / 2 - Math.abs(A.x - B.x), (A.h + B.h) / 2 - Math.abs(A.y - B.y)) / Math.min(A.w, B.w, A.h, B.h);
  const k = Math.max(0.01, reach * clamp(1.15 - 1.3 * deep));
  // far apart: two clean outlines; anything nearer goes through the field, so that no inner edge shows
  if (deep < -reach / Math.min(A.w, B.w, A.h, B.h) || reach <= 0) return [A, B].map((s) => line(edgeOf(s).map(([x, y]) => [x + s.x, y + s.y])) + "Z").join("");
  const pad = k / 2 + 8, x0 = Math.min(A.x - A.w / 2, B.x - B.w / 2) - pad, x1 = Math.max(A.x + A.w / 2, B.x + B.w / 2) + pad, y0 = Math.min(A.y - A.h / 2, B.y - B.h / 2) - pad, y1 = Math.max(A.y + A.h / 2, B.y + B.h / 2) + pad;
  const c = Math.max(4, Math.max(x1 - x0, y1 - y0) / 220), nx = Math.ceil((x1 - x0) / c), ny = Math.ceil((y1 - y0) / c), da = far(A), db = far(B);
  const v = new Float64Array((nx + 1) * (ny + 1));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const p = da(x0 + i * c, y0 + j * c), q = db(x0 + i * c, y0 + j * c), h = Math.max(k - Math.abs(p - q), 0) / k;
    // the neck fills the waist, it never swells the pair beyond its own bounds
    const yy = y0 + j * c, xx = x0 + i * c;
    v[j * (nx + 1) + i] = Math.max(Math.min(p, q) - (h * h * k) / 4, yy - y1 + pad, y0 + pad - yy, xx - x1 + pad, x0 + pad - xx);
  }
  return contour(v, nx, ny, x0, y0, c);
};
/** The zero line of a field of (nx + 1) x (ny + 1) values, negative inside, as a path. */
export const contour = (v: Float64Array, nx: number, ny: number, x0: number, y0: number, c: number) => {
  // Marching squares, inside on the right hand, then the pieces are linked to rings.
  const next = new Map<string, [string, number, number]>();
  const val = (i: number, j: number) => v[j * (nx + 1) + i]!;
  const cut = (i: number, j: number, i2: number, j2: number): [string, number, number] => {
    const a = val(i, j), b = val(i2, j2), t = a / (a - b);
    return [`${Math.min(i, i2)},${Math.min(j, j2)},${i === i2 ? "v" : "h"}`, x0 + (i + (i2 - i) * t) * c, y0 + (j + (j2 - j) * t) * c];
  };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const q: [number, number][] = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
    const on = q.map(([a, b]) => val(a, b) < 0), outs: [string, number, number][] = [], ins: [string, number, number][] = [];
    for (let e = 0; e < 4; e++) { const a = q[e]!, b = q[(e + 1) % 4]!; if (on[e] && !on[(e + 1) % 4]) outs.push(cut(...a, ...b)); if (!on[e] && on[(e + 1) % 4]) ins.push(cut(...a, ...b)); }
    ins.forEach((s, m) => next.set(s[0], outs[m]!));
  }
  let d = "";
  while (next.size) {
    const start = next.keys().next().value as string; let key = start; const ring: [number, number][] = [];
    while (next.has(key)) { const n = next.get(key)!; next.delete(key); ring.push([n[1], n[2]]); key = n[0]; }
    if (ring.length > 3) d += line(ring) + "Z";
  }
  return d;
};
/** One form with any number of small ones coming out of it or going into it, all in one outline. `reach` is how far each neck holds. */
export const joinAll = (A: Form, parts: Form[], reach: number) => {
  const all = parts.map((B) => {
    const deep = Math.min((A.w + B.w) / 2 - Math.abs(A.x - B.x), (A.h + B.h) / 2 - Math.abs(A.y - B.y)) / Math.min(A.w, B.w, A.h, B.h);
    return { B, k: Math.max(0.01, reach * clamp(1.15 - 1.3 * deep)), d: far(B) };
  });
  const box = [A, ...parts], pad = reach / 2 + 8;
  const x0 = Math.min(...box.map((q) => q.x - q.w / 2)) - pad, x1 = Math.max(...box.map((q) => q.x + q.w / 2)) + pad, y0 = Math.min(...box.map((q) => q.y - q.h / 2)) - pad, y1 = Math.max(...box.map((q) => q.y + q.h / 2)) + pad;
  const c = Math.max(4, Math.max(x1 - x0, y1 - y0) / 240), nx = Math.ceil((x1 - x0) / c), ny = Math.ceil((y1 - y0) / c), da = far(A), v = new Float64Array((nx + 1) * (ny + 1));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    // each part swells the form by some amount; the amounts are added so that two necks side by side meet in a curve and nothing swells where there is no part
    const x = x0 + i * c, y = y0 + j * c, base = da(x, y); let sum = 0;
    for (const { B, k, d } of all) {
      if (Math.abs(x - B.x) > B.w / 2 + k + 40) continue;
      const q = d(x, y), h = Math.max(k - Math.abs(base - q), 0) / k, off = base - Math.min(base, q) + (h * h * k) / 4;
      sum += Math.pow(off, 7);
    }
    v[j * (nx + 1) + i] = base - Math.pow(sum, 1 / 7);
  }
  return contour(v, nx, ny, x0, y0, c);
};
export const between = (a: Form, b: Form, t: number): Form => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t), h: mix(a.h, b.h, t), r: mix(a.r, b.r, t), fill: tint(a.fill, b.fill, clamp(t)), o: mix(a.o, b.o, clamp(t)), lift: mix(a.lift ?? 1, b.lift ?? 1, clamp(t)) });

export type LensKey = { at: number; v: [number, number, number]; len?: number; curve?: Curve };
/** The camera: world point in the middle of the frame, and zoom. Zooms are even to the eye and run round one still point. */
export const lensAt = (f: number, keys?: LensKey[]): [number, number, number] => {
  let c: [number, number, number] = keys?.[0]?.v ?? [540, 960, 1];
  for (const k of keys?.slice(1) ?? []) {
    if (f < k.at) break;
    const t = curveOf(k, f, "settle"), s = Math.exp(mix(Math.log(c[2]), Math.log(k.v[2]), t));
    const u = Math.abs(1 / c[2] - 1 / k.v[2]) < 0.002 ? t : (1 / c[2] - 1 / s) / (1 / c[2] - 1 / k.v[2]);
    c = [mix(c[0], k.v[0], u), mix(c[1], k.v[1], u), s];
  }
  return c;
};
export { lin };
