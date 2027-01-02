// The alphabet: every letter is a few strokes, every stroke a line of corners with a radius. Cap height 100, base line y 0, y down.
import { clamp } from "./ease";
export type Pt = [number, number];
export type Face = "round" | "tall" | "square";
/** A stroke: points along its middle line, `ring` when its ends meet. */
export type Line = { p: Pt[]; ring?: boolean };
type V = [number, number, number?];
/** Corners with radii to a dense middle line. The third number is the radius of that corner (0 is sharp). */
export const rounded = (v: V[], r = 1e9): Pt[] => {
  const n = v.length, rad = v.map((q, i) => (i === 0 || i === n - 1 ? 0 : q[2] ?? r)), out: Pt[] = [[v[0]![0], v[0]![1]]];
  const room = (i: number, j: number) => Math.hypot(v[i]![0] - v[j]![0], v[i]![1] - v[j]![1]) - (rad[j]! > 0 && rad[i]! > 0 ? Math.max(Math.min(rad[j]!, Math.hypot(v[i]![0] - v[j]![0], v[i]![1] - v[j]![1]) / 2), 0) : 0);
  for (let i = 1; i < n - 1; i++) {
    const [x, y] = v[i]!, a = Math.atan2(v[i - 1]![1] - y, v[i - 1]![0] - x), b = Math.atan2(v[i + 1]![1] - y, v[i + 1]![0] - x);
    let turn = Math.abs(a - b); if (turn > Math.PI) turn = 2 * Math.PI - turn;
    const d = Math.min(rad[i]! / Math.tan(turn / 2), room(i, i - 1), room(i, i + 1)), q = d * Math.tan(turn / 2);
    if (d < 0.5) { out.push([x, y]); continue; }
    const m = Math.atan2(Math.sin(a) + Math.sin(b), Math.cos(a) + Math.cos(b)), c = q / Math.sin(turn / 2), cx = x + Math.cos(m) * c, cy = y + Math.sin(m) * c;
    const s = Math.atan2(y + Math.sin(a) * d - cy, x + Math.cos(a) * d - cx); let e = Math.atan2(y + Math.sin(b) * d - cy, x + Math.cos(b) * d - cx) - s;
    if (e > Math.PI) e -= 2 * Math.PI; if (e < -Math.PI) e += 2 * Math.PI;
    for (let k = 0; k <= 24; k++) out.push([cx + Math.cos(s + (e * k) / 24) * q, cy + Math.sin(s + (e * k) / 24) * q]);
  }
  out.push([v[n - 1]![0], v[n - 1]![1]]);
  return out.filter((p, i) => i === 0 || Math.hypot(p[0] - out[i - 1]![0], p[1] - out[i - 1]![1]) > 1e-3 || n === 2);
};
export const lengths = (p: Pt[]) => { const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1]! + Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1])); return l; };
export const along = (p: Pt[], t: number, l = lengths(p)): Pt => {
  const d = clamp(t) * l[l.length - 1]!; let a = 0, b = p.length - 1;
  while (b - a > 1) { const c = (a + b) >> 1; if (l[c]! <= d) a = c; else b = c; }
  const s = l[b]! - l[a]!, k = s > 0 ? (d - l[a]!) / s : 0;
  return [p[a]![0] + (p[b]![0] - p[a]![0]) * k, p[a]![1] + (p[b]![1] - p[a]![1]) * k];
};
/** The part of a line from share a to share b. */
export const part = (p: Pt[], a: number, b: number): Pt[] => { const l = lengths(p), n = l[l.length - 1]!; return [along(p, a, l), ...p.filter((_, i) => l[i]! > a * n + 1e-6 && l[i]! < b * n - 1e-6), along(p, b, l)]; };

const FACES: Record<Face, { x: number; o: number; n: number; C: number; H: number; r: number; desc: number }> = {
  round: { x: 68, o: 68, n: 54, C: 92, H: 74, r: 1e9, desc: 34 },
  tall: { x: 72, o: 42, n: 38, C: 50, H: 46, r: 1e9, desc: 30 },
  square: { x: 70, o: 60, n: 54, C: 76, H: 70, r: 20, desc: 32 },
};
const make = (face: Face): Record<string, Line[]> => {
  const { x: X, o: O, n: N, C, H, r: R, desc: D } = FACES[face], sq = face === "square";
  const L = (...v: V[]): Line => ({ p: rounded(v, R) });
  const ring = (x0: number, y0: number, w: number, h: number, side: 1 | -1 = 1): Line => ({ ring: true, p: side === 1
    ? rounded([[x0 + w, y0 + h / 2], [x0 + w, y0], [x0, y0], [x0, y0 + h], [x0 + w, y0 + h], [x0 + w, y0 + h / 2]], R)
    : rounded([[x0, y0 + h / 2], [x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h], [x0, y0 + h / 2]], R) });
  const cut = (l: Line, a: number, b: number): Line => ({ p: part(l.p, a, b) });
  const dot = (x: number, y: number): Line => L([x, y], [x, y]);
  const stem = (x: number, a: number, b = 0) => L([x, a], [x, b]);
  const arch = (x: number, w: number): Line => L([x, -X + Math.min(R, w / 2)], [x, -X], [x + w, -X], [x + w, 0]);
  const f = face === "tall" ? 26 : 34, s = O * (sq ? 0.84 : 0.8), S = C * 0.68, Q = face === "tall" ? 40 : 58, mid = -52, e = sq ? 0.07 : 0.1;
  const bow = H * 0.84, K = 0.9;
  return {
    a: [ring(0, -X, O, X), stem(O, -X)], b: [stem(0, -100), ring(0, -X, O, X, -1)], c: [cut(ring(0, -X, O, X), e, 1 - e)],
    d: [ring(0, -X, O, X), stem(O, -100)], e: [cut(L([0, -X * 0.5, 0], [O, -X * 0.5, 0], [O, -X], [0, -X], [0, 0], [O, 0], [O, -X * 0.5]), 0, 0.915)],
    f: [L([f + 2, -100], [10, -100, Math.min(R, 26)], [10, 0]), L([-8, -X], [f - 2, -X])], g: [ring(0, -X, O, X), L([O, -X], [O, D], [O * 0.12, D])],
    h: [stem(0, -100), arch(0, N)], i: [stem(0, -X), dot(0, -98)], j: [L([0, -X], [0, D], [-22, D]), dot(0, -98)],
    k: [stem(0, -100), L([N * 0.86, -X], [0, -X * 0.4, 0], [N * 0.94, 0])], l: [stem(0, -100)],
    m: [L([0, 0], [0, -X], [N * K, -X], [N * K, 0]), arch(N * K, N * K)], n: [L([0, 0], [0, -X], [N, -X], [N, 0])], o: [ring(0, -X, O, X)],
    p: [stem(0, -X, D), ring(0, -X, O, X, -1)], q: [ring(0, -X, O, X), stem(O, -X, D)], r: [L([0, 0], [0, -X, Math.min(R, 34)], [f + 2, -X])],
    s: [cut(L([s, -X * 0.7], [s, -X], [0, -X], [0, -X * 0.52], [s, -X * 0.52], [s, 0], [-2, 0], [-2, -X * 0.3]), 0.1, 0.9)], t: [L([10, -92], [10, 0, Math.min(R, 24)], [f + 4, 0]), L([-8, -X], [f, -X])],
    u: [L([0, -X], [0, 0], [N, 0], [N, -X])], v: [L([0, -X], [N * 0.54, 0, 0], [N * 1.08, -X])],
    w: [L([0, -X], [N * 0.42, 0, 0], [N * 0.84, -X, 0], [N * 1.26, 0, 0], [N * 1.68, -X])], x: [L([0, -X], [N, 0]), L([N, -X], [0, 0])],
    y: [L([0, -X], [N * 0.54, 0]), L([N * 1.08, -X], [N * 0.54 - (D / X) * N * 0.54, D])], z: [L([0, -X], [N * 0.94, -X, 0], [0, 0, 0], [N * 0.94, 0])],
    A: [L([0, 0], [H * 0.56, -100, 0], [H * 1.12, 0]), L([H * 0.2, -33], [H * 0.92, -33])],
    B: [L([0, 0], [0, -100, 0], [bow * 0.92, -100], [bow * 0.92, mid], [0, mid, 0], [bow, mid], [bow, 0], [0, 0])], C: [cut(ring(0, -100, C, 100), sq ? 0.08 : 0.115, sq ? 0.92 : 0.885)],
    D: [{ ring: true, p: rounded([[0, -50], [0, 0, 0], [C * 0.86, 0], [C * 0.86, -100], [0, -100, 0], [0, -50]], R) }], E: [L([bow * 0.9, -100], [0, -100, 0], [0, 0, 0], [bow * 0.9, 0]), L([0, mid], [bow * 0.78, mid])],
    F: [L([bow * 0.9, -100], [0, -100, 0], [0, 0]), L([0, mid + 2], [bow * 0.76, mid + 2])], G: [cut(L([C, -50], [C, -100], [0, -100], [0, 0], [C, 0], [C, -46, 0], [C * 0.56, -46]), sq ? 0.07 : 0.085, 1)],
    H: [stem(0, -100), L([0, -50], [H, -50]), stem(H, -100)], I: [stem(0, -100)], J: [L([H * 0.6, -100], [H * 0.6, 0], [0, 0], [0, -24])], K: [stem(0, -100), L([H * 0.9, -100], [0, -40, 0]), L([H * 0.27, -58], [H * 0.96, 0])],
    L: [L([0, -100], [0, 0, 0], [H * 0.74, 0])], M: [L([0, 0], [0, -100, 0], [H * 0.6, -28, 0], [H * 1.2, -100, 0], [H * 1.2, 0])], N: [L([0, 0], [0, -100, 0], [H, 0, 0], [H, -100])], O: [ring(0, -100, C, 100)],
    P: [L([0, 0], [0, -100, 0], [bow, -100], [bow, -44], [0, -44])], Q: [ring(0, -100, C, 100), L([C * 0.62, -26], [C * 1.02, 6])], R: [L([0, 0], [0, -100, 0], [bow, -100], [bow, -46], [0, -46]), L([bow * 0.52, -46], [bow * 1.04, 0])],
    S: [cut(L([S, -72], [S, -100], [0, -100], [0, mid], [S, mid], [S, 0], [-3, 0], [-3, -28]), 0.09, 0.91)], T: [L([0, -100], [H, -100]), stem(H / 2, -100)], U: [L([0, -100], [0, 0], [H, 0], [H, -100])], V: [L([0, -100], [H * 0.55, 0, 0], [H * 1.1, -100])],
    W: [L([0, -100], [H * 0.4, 0, 0], [H * 0.8, -100, 0], [H * 1.2, 0, 0], [H * 1.6, -100])], X: [L([0, -100], [H * 0.96, 0]), L([H * 0.96, -100], [0, 0])], Y: [L([0, -100], [H * 0.52, -44, 0], [H * 1.04, -100]), L([H * 0.52, -44], [H * 0.52, 0])], Z: [L([0, -100], [H * 0.94, -100, 0], [0, 0, 0], [H * 0.94, 0])],
    "0": [ring(0, -100, C * 0.72, 100)], "1": [L([0, -78], [26, -100, 0], [26, 0])], "2": [L([0, -74], [0, -100], [Q, -100], [Q, -56, 30], [0, 0, 0], [Q, 0])], "3": [L([0, -100], [Q, -100], [Q, mid], [14, mid, 0], [Q + 2, mid], [Q + 2, 0], [0, 0])], "4": [L([Q * 0.7, 0], [Q * 0.7, -100, 0], [0, -26, 0], [Q, -26])],
    "5": [L([Q, -100], [4, -100, 0], [4, -58, 0], [Q, -58], [Q, 0], [0, 0])], "6": [L([Q * 0.86, -100], [0, -100], [0, 0], [Q, 0], [Q, -58], [0, -58], [0, -30])], "7": [L([0, -100], [Q, -100, 0], [Q * 0.3, 0])], "8": [L([Q / 2, -52], [3, -52], [3, -100], [Q - 3, -100], [Q - 3, -52], [0, -52], [0, 0], [Q, 0], [Q, -52], [Q / 2, -52])], "9": [L([Q * 0.14, 0], [Q, 0], [Q, -100], [0, -100], [0, -42], [Q, -42], [Q, -70])],
    ".": [dot(0, 0)], ",": [L([4, 0], [-4, 20])], ":": [dot(0, 0), dot(0, -X * 0.8)], "!": [stem(0, -100, -32), dot(0, 0)], "'": [stem(0, -100, -80)], "-": [L([0, -X * 0.48], [28, -X * 0.48])], "/": [L([0, 10], [42, -106])], "+": [L([0, -44], [48, -44]), L([24, -68], [24, -20])],
    "?": [cut(L([0, -66], [0, -100], [Q, -100], [Q, -60, 22], [Q / 2, -42, 14], [Q / 2, -28]), 0.06, 1), dot(Q / 2, 0)], "&": [L([C * 0.8, 0], [C * 0.13, -72, 14], [C * 0.13, -100], [C * 0.62, -100], [C * 0.6, -66, 20], [0, -46, 20], [0, 0], [C * 0.56, 0], [C * 0.84, -42])],
    "@": [L([66, -52], [66, -27], [30, -27], [30, -75], [66, -75], [66, -27, 17], [99, -27, 17], [99, -103, 53], [-5, -103, 53], [-5, 3, 53], [72, 3])],
    "(": [L([18, -108], [0, -84, 60], [0, -14, 60], [18, 10])], ")": [L([0, -108], [18, -84, 60], [18, -14, 60], [0, 10])],
  };
};
const cache = new Map<Face, Record<string, Line[]>>();
export const alphabet = (face: Face) => { let a = cache.get(face); if (!a) cache.set(face, (a = make(face))); return a; };
export const faces = Object.keys(FACES) as Face[];

// spacing by eye: the white between two letters, measured row by row, is the same everywhere
const ROWS = Array.from({ length: 36 }, (_, i) => -104 + i * 4), sides = new Map<string, { l: number[]; r: number[] }>();
const side = (face: Face, c: string) => {
  const key = face + c; let s = sides.get(key); if (s) return s;
  const l = ROWS.map(() => 1e3), r = ROWS.map(() => -1e3);
  for (const g of alphabet(face)[c]!) { const len = lengths(g.p), n = Math.max(1, Math.ceil(len[len.length - 1]! / 2)); for (let i = 0; i <= n; i++) { const [x, y] = along(g.p, i / n, len); ROWS.forEach((q, k) => { const d = Math.abs(q - y); if (d < 7) { const h = Math.sqrt(49 - d * d); l[k] = Math.min(l[k]!, x - h); r[k] = Math.max(r[k]!, x + h); } }); } }
  sides.set(key, (s = { l, r })); return s;
};
const pair = (face: Face, a: string, b: string) => {
  const A = side(face, a), B = side(face, b), ra = Math.max(...A.r), lb = Math.min(...B.l), X = FACES[face].x, cap = 20;
  let sum = 0, n = 0, near = 1e9;
  ROWS.forEach((y, k) => { const p = Math.min(cap, ra - A.r[k]!), q = Math.min(cap, B.l[k]! - lb); if (y >= -X - 6 && y <= 6) { sum += p + q; n++; } for (const j of [k - 1, k, k + 1]) if (A.r[k]! > -500 && (B.l[j] ?? 1e3) < 500) near = Math.min(near, ra - A.r[k]! + B.l[j]! - lb); });
  const want = (face === "tall" ? 23 : 25) + (sum / n < 1.5 ? 4 : 0);
  const air = ({ ".": 6, ",": 4, "?": 9, "!": 6, "@": 3 } as Record<string, number>)[b] ?? (a === "." || a === "@" ? 5 : 0);
  return ra - lb + Math.max(want - sum / n, 9 - near, -14) + air;
};
/** Places the letters of a text: x of each letter's own 0, in cap height 100, and the width of the ink. `track` opens every gap. */
export const setText = (text: string, face: Face, track = 0) => {
  const at: number[] = []; let x = 0, prev = "";
  for (const c of text) {
    if (c === " ") { at.push(x); x += 40; prev = prev ? prev + " " : ""; continue; }
    if (!alphabet(face)[c]) throw new Error(`the alphabet has no "${c}"`);
    if (prev) x += pair(face, prev[0]!, c) + track;
    else x = -Math.min(...side(face, c).l) - 7;
    at.push(x); prev = c;
  }
  const last = text[text.length - 1] === " " ? prev[0]! : prev;
  return { at, width: last ? at[text.trimEnd().length - 1]! + Math.max(...side(face, last).r) - 7 : 0 };
};
