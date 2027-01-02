/** Paths a light can run on. Every builder returns a Path around its own 0,0; u is the share of the whole way, 0 to 1. */
export type Pt = [number, number];
export type Sub = { p: Pt[]; closed: boolean };
/** make() is called late, because letters need their font first. */
export type Path = { make: () => Sub[]; name: string };
const path = (name: string, make: () => Sub[]): Path => { let got: Sub[] | null = null; return { name, make: () => (got ??= make()) }; };
const need = (name: string, v: Record<string, number>) => { for (const k in v) if (typeof v[k] !== "number" || !isFinite(v[k]!)) throw new Error(`${name}: ${k} must be a number, got ${JSON.stringify(v[k])}`); };
const rad = Math.PI / 180;
const arcPts = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number): Pt[] => { const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 5)); return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as Pt; }); };
/** Corners cut round with radius r (one number, or one for each corner). */
export const rounded = (pts: Pt[], r: number | number[], closed: boolean): Pt[] => {
  const n = pts.length, out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const c = pts[i]!, want = Array.isArray(r) ? r[i] ?? 0 : r;
    if (!closed && (i === 0 || i === n - 1)) { out.push(c); continue; }
    const a = pts[(i + n - 1) % n]!, b = pts[(i + 1) % n]!, la = Math.hypot(a[0] - c[0], a[1] - c[1]), lb = Math.hypot(b[0] - c[0], b[1] - c[1]);
    const ua: Pt = [(a[0] - c[0]) / la, (a[1] - c[1]) / la], ub: Pt = [(b[0] - c[0]) / lb, (b[1] - c[1]) / lb], half = Math.acos(Math.max(-1, Math.min(1, ua[0] * ub[0] + ua[1] * ub[1]))) / 2;
    if (want < 0.5 || half > 1.5) { out.push(c); continue; }
    const end = (k: number) => !closed && (k === 0 || k === n - 1), back = Math.min(want / Math.tan(half), end(i - 1) ? la : la / 2, end(i + 1) ? lb : lb / 2), R = back * Math.tan(half), d = R / Math.sin(half), m: Pt = [ua[0] + ub[0], ua[1] + ub[1]], ml = Math.hypot(...m), o: Pt = [c[0] + (m[0] / ml) * d, c[1] + (m[1] / ml) * d];
    const s: Pt = [c[0] + ua[0] * back, c[1] + ua[1] * back], e: Pt = [c[0] + ub[0] * back, c[1] + ub[1] * back], a0 = Math.atan2(s[1] - o[1], s[0] - o[0]); let a1 = Math.atan2(e[1] - o[1], e[0] - o[0]); while (a1 - a0 > Math.PI) a1 -= 2 * Math.PI; while (a1 - a0 < -Math.PI) a1 += 2 * Math.PI;
    out.push(...arcPts(o[0], o[1], R, R, a0, a1));
  }
  return out;
};
const one = (p: Pt[], closed: boolean): Sub[] => [{ p, closed }];

/** Straight, from left to right, middle at 0,0. angle in degrees. */
export const line = (length: number, angle = 0): Path => { need("line", { length, angle }); const c = (Math.cos(angle * rad) * length) / 2, s = (Math.sin(angle * rad) * length) / 2; return path("line", () => one([[-c, -s], [c, s]], false)); };
/** Starts at the top, runs clockwise; so do all closed forms. */
export const circle = (r: number, ry = r): Path => { need("circle", { r, ry }); return path("circle", () => one(arcPts(0, 0, r, ry, -Math.PI / 2, 1.5 * Math.PI).slice(0, -1), true)); };
/** A box with round corners; r may be a list: top right, bottom right, bottom left, top left. */
export const box = (w: number, h: number, r: number | [number, number, number, number] = 60): Path => { need("box", { w, h }); const a = w / 2, b = h / 2, q = Array.isArray(r) ? r : [r, r, r, r]; return path("box", () => one(rounded([[0, -b], [a, -b], [a, b], [-a, b], [-a, -b]], [0, ...q], true), true)); };
export const pill = (w: number, h: number): Path => box(w, h, Math.min(w, h) / 2);
/** The edge of the picture itself, margin px inside. Put it at x 540, y 960. */
export const frame = (margin = 40, r = 90): Path => box(1080 - 2 * margin, 1920 - 2 * margin, r);
/** Part of a circle; degrees clockwise, 0 is the top. */
export const arc = (r: number, from: number, to: number): Path => { need("arc", { r, from, to }); return path("arc", () => one(arcPts(0, 0, r, r, (from - 90) * rad, (to - 90) * rad), false)); };
/** A box with one side missing: "left" "right" "top" "bottom". Runs clockwise from end to end. */
export const open = (w: number, h: number, r = 60, missing: "left" | "right" | "top" | "bottom" = "left"): Path => { need("open", { w, h, r }); const a = w / 2, b = h / 2, all: Pt[] = [[-a, -b], [a, -b], [a, b], [-a, b]], k = { left: 0, top: 1, right: 2, bottom: 3 }[missing]; if (k === undefined) throw new Error(`open: side "${missing}" does not exist. Use left, right, top or bottom`); return path("open", () => one(rounded([0, 1, 2, 3].map((i) => all[(i + k) % 4]!), r, false), false)); };
/** Straight pieces through the points, corners round. */
export const poly = (points: Pt[], r = 40, closed = true): Path => { if (points.length < 2) throw new Error("poly: at least two points"); return path("poly", () => one(rounded(points, r, closed), closed)); };
/** A smooth way through the points. */
export const way = (points: Pt[], closed = false): Path => path("way", () => { const n = points.length, at = (i: number) => (closed ? points[(i + n) % n]! : points[Math.max(0, Math.min(n - 1, i))]!), out: Pt[] = []; for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let k = 0; k < 24; k++) { const t = k / 24, f = (q: 0 | 1) => { const m0 = (c[q] - a[q]) / 2, m1 = (d[q] - b[q]) / 2, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[q] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c[q] + (t3 - t2) * m1; }; out.push([f(0), f(1)]); } } if (!closed) out.push(points[n - 1]!); return out.length ? one(out, closed) : one(points, closed); });
export const stairs = (w: number, h: number, steps: number, r = 24): Path => { need("stairs", { w, h, steps }); const p: Pt[] = [[-w / 2, h / 2]]; for (let i = 0; i < steps; i++) { p.push([-w / 2 + ((i + 0.5) * w) / steps, h / 2 - (i * h) / steps], [-w / 2 + ((i + 0.5) * w) / steps, h / 2 - ((i + 1) * h) / steps]); } p.push([w / 2, -h / 2]); return path("stairs", () => one(rounded(p, r, false), false)); };
export const spiral = (r: number, turns: number, inner = 0): Path => { need("spiral", { r, turns, inner }); return path("spiral", () => { const n = Math.ceil(turns * 90); return one(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = t * turns * 2 * Math.PI - Math.PI / 2, q = r + (inner - r) * t; return [q * Math.cos(a), q * Math.sin(a)] as Pt; }), false); }); };
/** The hook of a question mark without its dot, h high; the dot belongs at dotOf(h). */
export const question = (h: number): Path => { need("question", { h }); const r = h * 0.27; return path("question", () => { const p = arcPts(0, -h / 2 + r, r, r, -172 * rad, 42 * rad), e = p[p.length - 1]!, foot = h / 2; const c1: Pt = [e[0] - r * 0.52, e[1] + r * 0.58], c2: Pt = [0, e[1] + r * 0.62], z: Pt = [0, e[1] + r * 1.42]; for (let i = 1; i <= 30; i++) { const t = i / 30, q = 1 - t; p.push([q ** 3 * e[0] + 3 * q * q * t * c1[0] + 3 * q * t * t * c2[0] + t ** 3 * z[0], q ** 3 * e[1] + 3 * q * q * t * c1[1] + 3 * q * t * t * c2[1] + t ** 3 * z[1]]); } p.push([0, Math.max(z[1] + 1, foot)]); return one(p, false); }); };
/** Any SVG path; each M begins a new piece, Z closes it. */
export const svg = (d: string): Path => path("svg", () => flatten(d));

const flatten = (d: string): Sub[] => {
  const tok = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [], out: Sub[] = []; let i = 0, c = "", x = 0, y = 0, sx = 0, sy = 0, cur: Pt[] = [], lx = 0, ly = 0;
  const num = () => { const v = Number(tok[i++]); if (!isFinite(v)) throw new Error(`svg: a number is missing after ${c} in "${d.slice(0, 40)}"`); return v; }, end = (closed: boolean) => { if (cur.length > 1) { const a = cur[0]!, b = cur[cur.length - 1]!; if (closed && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01) cur.pop(); out.push({ p: cur, closed }); } cur = []; };
  const bez = (q: Pt[]) => { const L = q.slice(1).reduce((s, v, k) => s + Math.hypot(v[0] - q[k]![0], v[1] - q[k]![1]), 0), n = Math.max(4, Math.ceil(L / 5)); for (let k = 1; k <= n; k++) { let w = q; const t = k / n; while (w.length > 1) w = w.slice(1).map((v, j) => [w[j]![0] + (v[0] - w[j]![0]) * t, w[j]![1] + (v[1] - w[j]![1]) * t] as Pt); cur.push(w[0]!); } };
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i]!)) c = tok[i++]!; const rel = c === c.toLowerCase(), C = c.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === "M") { end(false); x = ox + num(); y = oy + num(); sx = x; sy = y; cur = [[x, y]]; c = rel ? "l" : "L"; }
    else if (C === "L") { x = ox + num(); y = oy + num(); cur.push([x, y]); } else if (C === "H") { x = ox + num(); cur.push([x, y]); } else if (C === "V") { y = oy + num(); cur.push([x, y]); }
    else if (C === "C" || C === "S" || C === "Q" || C === "T") { const from: Pt = [x, y], q: Pt[] = [from]; if (C === "S" || C === "T") q.push([2 * x - lx, 2 * y - ly]); const k = { C: 3, S: 2, Q: 2, T: 1 }[C]; for (let j = 0; j < k; j++) q.push([ox + num(), oy + num()]); bez(q); [lx, ly] = q[q.length - 2]!; [x, y] = q[q.length - 1]!; continue; }
    else if (C === "Z") { end(true); x = sx; y = sy; cur = [[x, y]]; } else throw new Error(`svg: command ${c} is not known. Use M L H V C S Q T Z`);
    lx = x; ly = y;
  }
  end(false); return out.filter((s) => s.p.length > 1);
};

const ang = (v: number) => { while (v > Math.PI) v -= 2 * Math.PI; while (v < -Math.PI) v += 2 * Math.PI; return v; };
export const subLength = (s: Sub) => { let L = 0; for (let i = 1; i < s.p.length; i++) L += Math.hypot(s.p[i]![0] - s.p[i - 1]![0], s.p[i]![1] - s.p[i - 1]![1]); if (s.closed) { const a = s.p[0]!, b = s.p[s.p.length - 1]!; L += Math.hypot(a[0] - b[0], a[1] - b[1]); } return L; };
/** n points at equal distance. Closed: the last one lies one step before the first. */
export const even = (s: Sub, n: number): Pt[] => { const p = s.closed ? [...s.p, s.p[0]!] : s.p, L = subLength(s), step = L / (s.closed ? n : n - 1), out: Pt[] = []; let k = 1, done = 0, seg = Math.hypot(p[1]![0] - p[0]![0], p[1]![1] - p[0]![1]); for (let i = 0; i < n; i++) { const want = i * step; while (done + seg < want && k < p.length - 1) { done += seg; k++; seg = Math.hypot(p[k]![0] - p[k - 1]![0], p[k]![1] - p[k - 1]![1]); } const t = seg ? Math.min(1, (want - done) / seg) : 0, a = p[k - 1]!, b = p[k]!; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } return out; };

/** Length of the whole way in px. */
export const lengthOf = (p: Path) => p.make().reduce((s, q) => s + subLength(q), 0);
/** Share of the way that lies nearest to x, y (in the path's own pixels, 0,0 in its middle). */
export const uAt = (p: Path, x: number, y: number) => { const subs = p.make(), total = lengthOf(p); let best = 1e9, u = 0, done = 0; for (const s of subs) { const q = s.closed ? [...s.p, s.p[0]!] : s.p; for (let i = 1; i < q.length; i++) { const a = q[i - 1]!, b = q[i]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = l ? Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (l * l))) : 0, d = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y); if (d < best - 1e-6) { best = d; u = (done + t * l) / total; } done += l; } } return u; };
/** The same closed form, but the way begins at u. */
export const from = (p: Path, u: number): Path => path(p.name, () => p.make().map((s) => { if (!s.closed) return s; const q = even(s, 720), k = Math.round((((u % 1) + 1) % 1) * 720); return { p: [...q.slice(k), ...q.slice(0, k)], closed: true }; }));
/** The same way, walked backwards. */
export const flip = (p: Path): Path => path(p.name, () => p.make().map((s) => ({ closed: s.closed, p: s.closed ? [s.p[0]!, ...s.p.slice(1).reverse()] : [...s.p].reverse() })));
/** Only the part from u0 to u1, open. */
export const part = (p: Path, u0: number, u1: number): Path => path(p.name, () => { const s = p.make()[0]!, n = 960, q = even(s, n), k0 = Math.round(u0 * n), k1 = Math.round(u1 * n); return one(Array.from({ length: Math.max(2, k1 - k0) }, (_, i) => q[s.closed ? (((i + k0) % n) + n) % n : Math.min(n - 1, i + k0)]!), false); });
export const shift = (p: Path, x: number, y: number, s = 1, rot = 0): Path => path(p.name, () => { const c = Math.cos(rot * rad) * s, d = Math.sin(rot * rad) * s; return p.make().map((q) => ({ closed: q.closed, p: q.p.map(([a, b]) => [a * c - b * d + x, a * d + b * c + y] as Pt) })); });
/** Several pieces as one path: the light goes through them one after the other. */
export const join = (...ps: Path[]): Path => path("join", () => ps.flatMap((p) => p.make()));
export const late = path;
export const flattenSvg = flatten;

/** One form on its way to another. bend: the curve itself opens and closes; glide: every point goes straight to its new place. */
export const between = (A: Sub[], B: Sub[], t: number, how: "bend" | "glide", hold: "middle" | "start" | "end"): Sub[] => {
  if (t <= 0) return A; if (t >= 1) return B;
  const split = (S: Sub[], n: number) => { S = [...S]; while (S.length < n) { let k = 0; S.forEach((s, i) => { if (subLength(s) > subLength(S[k]!)) k = i; }); const q = even(S[k]!, 401), c = S[k]!.closed; S.splice(k, 1, { p: q.slice(0, 201), closed: false }, { p: c ? [...q.slice(200), q[0]!] : q.slice(200), closed: false }); } return S; };
  const n = Math.max(A.length, B.length), a = split(A, n), b = split(B, n);
  return a.map((s, i) => {
    const e = b[i]!, N = 480, closed = s.closed && e.closed, full = (q: Sub) => (closed ? even(q, N) : even(q.closed ? { p: [...q.p, q.p[0]!], closed: false } : q, N)), P = full(s), Q = full(e);
    if (how === "glide") return { closed, p: P.map((v, k) => [v[0] + (Q[k]![0] - v[0]) * t, v[1] + (Q[k]![1] - v[1]) * t] as Pt) };
    const M = closed ? N : N - 1, turn = (R: Pt[]) => { const o: number[] = []; for (let k = 0; k < M; k++) { const u = R[k]!, v = R[(k + 1) % N]!, h = Math.atan2(v[1] - u[1], v[0] - u[0]); o.push(k ? o[k - 1]! + ang(h - o[k - 1]!) : h); } return o; }, ha = turn(P), hb = turn(Q);
    const off = ang(hb[0]! - ha[0]!) - (hb[0]! - ha[0]!); const mean = ha.reduce((v, h, k) => v + hb[k]! + off - h, 0) / M, fix = Math.abs(mean) > Math.PI ? -2 * Math.PI * Math.round(mean / (2 * Math.PI)) : 0;
    const la = Math.hypot(P[1]![0] - P[0]![0], P[1]![1] - P[0]![1]), lb = Math.hypot(Q[1]![0] - Q[0]![0], Q[1]![1] - Q[0]![1]), l = la + (lb - la) * t, R: Pt[] = [[0, 0]]; let x = 0, y = 0;
    for (let k = 0; k < M; k++) { const h = ha[k]! + (hb[k]! + off + fix - ha[k]!) * t; x += Math.cos(h) * l; y += Math.sin(h) * l; R.push([x, y]); }
    if (closed) { R.pop(); for (let k = 0; k < N; k++) { R[k]![0] -= (x * k) / N; R[k]![1] -= (y * k) / N; } }
    const spot = (v: Pt[]): Pt => (hold === "start" ? v[0]! : hold === "end" ? v[v.length - 1]! : [v.reduce((z, w) => z + w[0], 0) / v.length, v.reduce((z, w) => z + w[1], 0) / v.length]), p0 = spot(P), p1 = spot(Q), r = spot(R), dx = p0[0] + (p1[0] - p0[0]) * t - r[0], dy = p0[1] + (p1[1] - p0[1]) * t - r[1];
    return { closed, p: R.map((v) => [v[0] + dx, v[1] + dy] as Pt) };
  });
};
