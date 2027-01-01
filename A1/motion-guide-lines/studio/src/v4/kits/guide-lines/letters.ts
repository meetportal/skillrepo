// Letters built from circles and bars. Every part is a region bounded by the guides listed with it.
import { along, arcband, bar, box, Circle, common, disc, join, Line, P, ring, Shape } from "./geo";

export type Part = { name: string; shape: Shape; kind: "ring" | "arc" | "bar" | "dot"; from?: number; to?: number };
export type Guide = { circle?: Circle; line?: Line };
type Glyph = { parts: Part[]; circles: Circle[]; lines: Line[]; width: number; l: "s" | "r" | "o"; r: "s" | "r" | "o" };
type M = { h: number; w: number; r: number; cap: number; asc: number; desc: number };

// A glyph is drawn with its left edge at x 0 and its base line at y 0. h height of small letters, w stroke, r radius of the middle line of a bowl.
const R = (m: M) => m.r + m.w / 2;
/** Radius of an arch so that its legs fall on whole pixels. */
const RR = (m: M, k: number) => Math.round(2 * m.r * k) / 2;
const stem = (x: number, y0: number, y1: number, m: M, name = "stem"): Part => ({ name, kind: "bar", shape: bar([x, y0], [x, y1], m.w) });
const level = (x0: number, x1: number, y: number, m: M, name = "bar"): Part => ({ name, kind: "bar", shape: bar([x0, y], [x1, y], m.w) });
const bowl = (x: number, y: number, r: number, m: M, name = "bowl"): Part => ({ name, kind: "ring", shape: ring(x, y, r, m.w), from: -90 });
const bow = (x: number, y: number, r: number, a: number, b: number, m: M, name = "bow"): Part => ({ name, kind: "arc", shape: arcband(x, y, r, m.w, Math.min(a, b) - 40 / r, Math.max(a, b) + 40 / r), from: a, to: b });   // 0.7 px longer at both ends: no hairline where a stem goes on
/** Slanted stroke, cut off level at the top and the foot; the ends are the middle of the cut. */
const slant = (a: P, b: P, m: M, name = "slant"): Part => { const k = (m.w * Math.hypot(b[0] - a[0], b[1] - a[1])) / Math.abs(b[1] - a[1]) / 2; return { name, kind: "bar", shape: { polys: [[[[a[0] - k, a[1]], [a[0] + k, a[1]], [b[0] + k, b[1]], [b[0] - k, b[1]]]]], w: [m.w], mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] } }; };
/** Arm of a k: runs into the stem and is cut off inside it. */
const armed = (b: P, a: P, m: M): Part => { const on: P = along(b, a, 1.3), p = slant(b, on, m, "arm"); return { ...p, shape: { ...common(p.shape, box(m.w / 2, -3 * m.h, 9 * m.h, 3 * m.h)), w: [m.w] } }; };
const half = (m: M, a: P, b: P) => (m.w * Math.hypot(b[0] - a[0], b[1] - a[1])) / Math.abs(b[1] - a[1]) / 2;
const g = (parts: Part[], circles: Circle[], lines: Line[], width: number, l: Glyph["l"], r: Glyph["r"]): Glyph => ({ parts, circles, lines, width, l, r });
const both = (x: number, y: number, r: number, m: M): Circle[] => [[x, y, r + m.w / 2], [x, y, r - m.w / 2]];
const up = (x: number, y0: number, y1: number, m: M): Line[] => [[[x - m.w / 2, y0], [x - m.w / 2, y1]], [[x + m.w / 2, y0], [x + m.w / 2, y1]]];
const flat = (x0: number, x1: number, y: number, m: M): Line[] => [[[x0, y - m.w / 2], [x1, y - m.w / 2]], [[x0, y + m.w / 2], [x1, y + m.w / 2]]];
const arches = (n: number, rr: number, m: M): Glyph => {   // n, m, h: a stem and half rings that go on as legs
  const w = m.w, y = -m.h + rr + w / 2, parts = [stem(w / 2, 0, -m.h, m)], circles: Circle[] = [], lines = up(w / 2, 0, -m.h, m);
  for (let i = 0; i < n; i++) { const x = w / 2 + rr + i * 2 * rr; parts.push({ ...bow(x, y, rr, 180, 360, m, n > 1 ? `arch${i + 1}` : "arch") }, stem(x + rr, y, 0, m, n > 1 ? `leg${i + 1}` : "leg")); circles.push(...both(x, y, rr, m)); lines.push(...up(x + rr, y, 0, m)); }
  return g(parts, circles, lines, w + 2 * rr * n, "s", "s");
};
const ess = (rr: number, top: number, m: M): Glyph => { const x = rr + m.w / 2, y1 = top + rr + m.w / 2, y2 = -rr - m.w / 2; return g([bow(x, y1, rr, -25, -270, m, "upper"), bow(x, y2, rr, -90, 155, m, "lower")], [...both(x, y1, rr, m), ...both(x, y2, rr, m)], [], 2 * rr + m.w, "r", "r"); };

const A: Record<string, (m: M) => Glyph> = {
  a: (m) => { const q = R(m), x = q + m.r; return g([bowl(q, -q, m.r, m), stem(x, -m.h, 0, m)], both(q, -q, m.r, m), up(x, -m.h, 0, m), 2 * q, "r", "s"); },
  b: (m) => { const q = R(m); return g([stem(m.w / 2, -m.asc, 0, m), bowl(q, -q, m.r, m)], both(q, -q, m.r, m), up(m.w / 2, -m.asc, 0, m), 2 * q, "s", "r"); },
  c: (m) => { const q = R(m); return g([bow(q, -q, m.r, -42, -318, m)], both(q, -q, m.r, m), [], q + (m.r + m.w / 2) * 0.78, "r", "o"); },
  d: (m) => { const q = R(m), x = q + m.r; return g([bowl(q, -q, m.r, m), stem(x, -m.asc, 0, m)], both(q, -q, m.r, m), up(x, -m.asc, 0, m), 2 * q, "r", "s"); },
  e: (m) => { const q = R(m), b = m.w * 0.86; const y = -q; return g([bow(q, y, m.r, 0, -318, m), { name: "bar", kind: "bar", shape: common(box(q - m.r, y - b / 2, 2 * m.r + m.w / 2, b), disc(q, y, q)) }], both(q, y, m.r, m), [[[q - m.r, y - b / 2], [q + q, y - b / 2]], [[q - m.r, y + b / 2], [q + q, y + b / 2]]], 2 * q, "r", "r"); },
  f: (m) => { const rr = m.r * 0.62, x = m.w * 0.5 + m.r * 0.42, y = -m.asc + rr + m.w / 2; return g([bow(x + rr, y, rr, 180, 285, m, "hook"), stem(x, y, 0, m), level(x - m.w / 2 - m.r * 0.42, x + m.w / 2 + m.r * 0.5, -m.h + m.w * 0.5, m)], both(x + rr, y, rr, m), [...up(x, y, 0, m), ...flat(0, x + m.w / 2 + m.r * 0.5, -m.h + m.w * 0.5, m)], x + rr * 1.15, "o", "o"); },
  g: (m) => { const q = R(m), x = q + m.r, y = -m.r * 0.16; return g([bowl(q, -q, m.r, m), stem(x, -m.h, y, m), bow(q, y, m.r, 0, 138, m, "hook")], [...both(q, -q, m.r, m), ...both(q, y, m.r, m)], up(x, -m.h, y, m), 2 * q, "r", "s"); },
  h: (m) => { const a = arches(1, RR(m, 0.88), m); return { ...a, parts: [stem(m.w / 2, -m.asc, 0, m), ...a.parts.slice(1)], lines: [...up(m.w / 2, -m.asc, 0, m), ...a.lines.slice(2)] }; },
  i: (m) => { const d = m.w * 0.6, y = -m.h - m.w * 0.42 - d; return g([stem(d, -m.h, 0, m), { name: "dot", kind: "dot", shape: disc(d, y, d) }], [[d, y, d]], up(d, -m.h, 0, m), 2 * d, "s", "s"); },
  j: (m) => { const d = m.w * 0.6, rr = m.r * 0.6, x = rr + m.w / 2, y = -m.h - m.w * 0.42 - d; return g([stem(x, -m.h, 0, m), bow(x - rr, 0, rr, 0, 80, m, "hook"), { name: "dot", kind: "dot", shape: disc(x, y, d) }], [[x, y, d], ...both(x - rr, 0, rr, m)], up(x, -m.h, 0, m), x + m.w / 2, "o", "s"); },
  k: (m) => { const w = m.w, a: P = [w / 2, -m.h * 0.3], b: P = [m.h * 0.84, -m.h], c: P = along(b, a, 0.56), e: P = [m.h * 0.92, 0]; return g([stem(w / 2, -m.asc, 0, m), armed(b, a, m), slant(c, e, m, "leg")], [], [...up(w / 2, -m.asc, 0, m), [b, a], [c, e]], e[0] + half(m, c, e), "s", "o"); },
  l: (m) => g([stem(m.w / 2, -m.asc, 0, m)], [], up(m.w / 2, -m.asc, 0, m), m.w, "s", "s"),
  m: (m) => arches(2, RR(m, 0.8), m),
  n: (m) => arches(1, RR(m, 0.88), m),
  o: (m) => { const q = R(m); return g([bowl(q, -q, m.r, m)], both(q, -q, m.r, m), [], 2 * q, "r", "r"); },
  p: (m) => { const q = R(m); return g([bowl(q, -q, m.r, m), stem(m.w / 2, -m.h, m.desc, m)], both(q, -q, m.r, m), up(m.w / 2, -m.h, m.desc, m), 2 * q, "s", "r"); },
  q: (m) => { const q = R(m), x = q + m.r; return g([bowl(q, -q, m.r, m), stem(x, -m.h, m.desc, m)], both(q, -q, m.r, m), up(x, -m.h, m.desc, m), 2 * q, "r", "s"); },
  r: (m) => { const rr = RR(m, 0.88), x = m.w / 2, y = -m.h + rr + m.w / 2; return g([stem(x, 0, -m.h, m), bow(x + rr, y, rr, 180, 292, m, "arm")], both(x + rr, y, rr, m), up(x, 0, -m.h, m), x + rr * 1.3 + m.w * 0.1, "s", "o"); },
  s: (m) => ess((m.h - m.w) / 4, -m.h, m),
  t: (m) => { const x = m.r * 0.45 + m.w / 2; return g([stem(x, -m.asc * 0.92, 0, m), level(0, x + m.w / 2 + m.r * 0.52, -m.h + m.w * 0.5, m)], [], [...up(x, -m.asc * 0.92, 0, m), ...flat(0, x + m.w / 2 + m.r * 0.52, -m.h + m.w * 0.5, m)], x + m.w / 2 + m.r * 0.52, "o", "o"); },
  u: (m) => { const rr = RR(m, 0.88), y = -rr - m.w / 2, x = m.w / 2 + rr; return g([stem(m.w / 2, -m.h, y, m), bow(x, y, rr, 180, 0, m, "bow"), stem(x + rr, -m.h, 0, m, "leg")], both(x, y, rr, m), [...up(m.w / 2, -m.h, y, m), ...up(x + rr, -m.h, 0, m)], m.w + 2 * rr, "s", "s"); },
  v: (m) => vee(1, m.h, 0.44 * m.h, m),
  w: (m) => vee(2, m.h, 0.37 * m.h, m),
  x: (m) => cross(m.h, 0.8 * m.h, m),
  y: (m) => { const d = 0.44 * m.h, k = half(m, [0, 0], [d, m.h]), x = k + d, f = m.desc / m.h; return g([slant([k, -m.h], [x, 0], m, "arm"), slant([x + d, -m.h], [x - d * f, m.desc], m, "stem")], [], [[[k, -m.h], [x, 0]], [[x + d, -m.h], [x - d * f, m.desc]]], 2 * (k + d), "o", "o"); },
  z: (m) => zed(m.h, 0.8 * m.h, m),
  A: (m) => { const H = m.cap, d = 0.42 * H, k = half(m, [0, 0], [d, H]), x = k + d, y = -H * 0.24; return g([slant([x, -H], [k, 0], m, "left"), slant([x, -H], [x + d, 0], m, "right"), { name: "bar", kind: "bar", shape: box(x - d * 0.7, y - m.w / 2, 1.4 * d, m.w) }], [], [[[x, -H], [k, 0]], [[x, -H], [x + d, 0]], ...flat(x - d, x + d, y, m)], 2 * x, "o", "o"); },
  B: (m) => { const H = m.cap, w = m.w, r1 = (H - w) / 4, x = w / 2 + H * 0.2, y1 = -H + r1 + w / 2, y2 = -r1 - w / 2; const lobe = (y: number, n: string): Part => ({ name: n, kind: "arc", from: -90, to: 90, shape: join(arcband(x, y, r1, w, -90, 90), bar([w / 2, y - r1], [x + 0.5, y - r1], w), bar([w / 2, y + r1], [x + 0.5, y + r1], w)) }); return g([stem(w / 2, -H, 0, m), lobe(y1, "upper"), lobe(y2, "lower")], [...both(x, y1, r1, m), ...both(x, y2, r1, m)], [...up(w / 2, -H, 0, m), ...flat(0, x, -H + w / 2, m), ...flat(0, x, -H / 2, m), ...flat(0, x, -w / 2, m)], x + r1 + w / 2, "s", "r"); },
  C: (m) => { const r = (m.cap - m.w) / 2, q = r + m.w / 2; return g([bow(q, -q, r, -42, -318, m)], both(q, -q, r, m), [], q + q * 0.78, "r", "o"); },
  D: (m) => { const H = m.cap, w = m.w, r = (H - w) / 2, x = w / 2 + H * 0.1, y = -H / 2; return g([stem(w / 2, -H, 0, m), { name: "bow", kind: "arc", from: -90, to: 90, shape: join(arcband(x, y, r, w, -90, 90), bar([w / 2, y - r], [x + 0.5, y - r], w), bar([w / 2, y + r], [x + 0.5, y + r], w)) }], both(x, y, r, m), [...up(w / 2, -H, 0, m), ...flat(0, x, -H + w / 2, m), ...flat(0, x, -w / 2, m)], x + r + w / 2, "s", "r"); },
  E: (m) => teeth([-m.cap + m.w / 2, -m.cap / 2, -m.w / 2], [1, 0.9, 1], m),
  F: (m) => teeth([-m.cap + m.w / 2, -m.cap * 0.48], [1, 0.88], m),
  G: (m) => { const r = (m.cap - m.w) / 2, q = r + m.w / 2; return g([bow(q, -q, r, -42, -360, m), { name: "bar", kind: "bar", shape: common(box(q + r * 0.1, -q, q, m.w), disc(q, -q, q)) }], both(q, -q, r, m), flat(q, 2 * q, -q + m.w / 2, m), 2 * q, "r", "r"); },
  H: (m) => { const W = m.cap * 0.74; return g([stem(m.w / 2, -m.cap, 0, m, "left"), level(m.w / 2, W - m.w / 2, -m.cap * 0.52, m), stem(W - m.w / 2, -m.cap, 0, m, "right")], [], [...up(m.w / 2, -m.cap, 0, m), ...up(W - m.w / 2, -m.cap, 0, m), ...flat(0, W, -m.cap * 0.52, m)], W, "s", "s"); },
  I: (m) => g([stem(m.w / 2, -m.cap, 0, m)], [], up(m.w / 2, -m.cap, 0, m), m.w, "s", "s"),
  J: (m) => { const rr = m.cap * 0.25, x = rr * 2 + m.w / 2; return g([stem(x, -m.cap, -rr - m.w / 2, m), bow(x - rr, -rr - m.w / 2, rr, 0, 165, m, "hook")], both(x - rr, -rr - m.w / 2, rr, m), up(x, -m.cap, -rr - m.w / 2, m), x + m.w / 2, "o", "s"); },
  K: (m) => { const H = m.cap, w = m.w, a: P = [w / 2, -H * 0.3], b: P = [H * 0.66, -H], c: P = along(b, a, 0.56), e: P = [H * 0.74, 0]; return g([stem(w / 2, -H, 0, m), armed(b, a, m), slant(c, e, m, "leg")], [], [...up(w / 2, -H, 0, m), [b, a], [c, e]], e[0] + half(m, c, e), "s", "o"); },
  L: (m) => teeth([-m.w / 2], [0.94], m),
  M: (m) => { const H = m.cap, W = H * 1.02, x = W / 2, k = half(m, [0, 0], [x - m.w / 2, H]); return g([stem(m.w / 2, 0, -H, m, "left"), slant([k, -H], [x, -H * 0.12], m, "down"), slant([W - k, -H], [x, -H * 0.12], m, "up"), stem(W - m.w / 2, -H, 0, m, "right")], [], [...up(m.w / 2, 0, -H, m), ...up(W - m.w / 2, 0, -H, m), [[k, -H], [x, -H * 0.12]], [[W - k, -H], [x, -H * 0.12]]], W, "s", "s"); },
  N: (m) => { const H = m.cap, W = H * 0.76, k = half(m, [0, 0], [W - m.w * 1.2, H]); return g([stem(m.w / 2, 0, -H, m, "left"), slant([k, -H], [W - k, 0], m), stem(W - m.w / 2, -H, 0, m, "right")], [], [...up(m.w / 2, 0, -H, m), ...up(W - m.w / 2, 0, -H, m), [[k, -H], [W - k, 0]]], W, "s", "s"); },
  O: (m) => { const r = (m.cap - m.w) / 2, q = r + m.w / 2; return g([bowl(q, -q, r, m)], both(q, -q, r, m), [], 2 * q, "r", "r"); },
  P: (m) => pee(m, false),
  Q: (m) => { const r = (m.cap - m.w) / 2, q = r + m.w / 2; return g([bowl(q, -q, r, m), slant([q + r * 0.3, -q * 0.55], [q + r * 0.95, 0], m, "tail")], both(q, -q, r, m), [[[q + r * 0.3, -q * 0.55], [q + r * 0.95, 0]]], 2 * q, "r", "r"); },
  R: (m) => pee(m, true),
  S: (m) => ess((m.cap - m.w) / 4, -m.cap, m),
  T: (m) => { const W = m.cap * 0.72; return g([level(0, W, -m.cap + m.w / 2, m), stem(W / 2, -m.cap, 0, m)], [], [...flat(0, W, -m.cap + m.w / 2, m), ...up(W / 2, -m.cap, 0, m)], W, "o", "o"); },
  U: (m) => { const rr = m.cap * 0.29, y = -rr - m.w / 2, x = m.w / 2 + rr; return g([stem(m.w / 2, -m.cap, y, m, "left"), bow(x, y, rr, 180, 0, m), stem(x + rr, -m.cap, y, m, "right")], both(x, y, rr, m), [...up(m.w / 2, -m.cap, y, m), ...up(x + rr, -m.cap, y, m)], m.w + 2 * rr, "s", "s"); },
  V: (m) => vee(1, m.cap, 0.41 * m.cap, m),
  W: (m) => vee(2, m.cap, 0.34 * m.cap, m),
  X: (m) => cross(m.cap, 0.74 * m.cap, m),
  Y: (m) => { const H = m.cap, d = 0.38 * H, k = half(m, [0, 0], [d, H * 0.56]), x = k + d, y = -H * 0.44; return g([slant([k, -H], [x, y], m, "left"), slant([x + d, -H], [x, y], m, "right"), stem(x, y - m.w * 0.2, 0, m)], [], [[[k, -H], [x, y]], [[x + d, -H], [x, y]], ...up(x, y, 0, m)], 2 * x, "o", "o"); },
  Z: (m) => zed(m.cap, 0.7 * m.cap, m),
  "@": (m) => { const o = at(0, 0, m.r, m.w), q = 3 * m.r + m.w / 2, mv = (s: Shape): Shape => ({ ...s, polys: s.polys.map((p) => p.map((r) => r.map(([x, y]) => [x + q, y - R(m)] as P))), mid: [s.mid[0] + q, s.mid[1] - R(m)] }); return g(o.parts.map((p) => ({ ...p, shape: mv(p.shape) })), o.circles.map(([x, y, r]) => [x + q, y - R(m), r]), o.lines.map((l) => l.map(([x, y]) => [x + q, y - R(m)]) as Line), 2 * q, "r", "r"); },
  ".": (m) => { const d = m.w * 0.6; return g([{ name: "dot", kind: "dot", shape: disc(d, -d, d) }], [[d, -d, d]], [], 2 * d, "s", "s"); },
  "!": (m) => { const d = m.w * 0.6; return g([stem(d, -m.cap, -d * 2 - m.w * 0.42, m), { name: "dot", kind: "dot", shape: disc(d, -d, d) }], [[d, -d, d]], up(d, -m.cap, -d * 2 - m.w * 0.42, m), 2 * d, "s", "s"); },
  "?": (m) => { const d = m.w * 0.6, r = m.cap * 0.25, x = r + m.w / 2, y = -m.cap + x; return g([bow(x, y, r, -170, 90, m, "hook"), stem(x, y + r - m.w / 2, -d * 2 - m.w * 0.42, m), { name: "dot", kind: "dot", shape: disc(x, -d, d) }], [...both(x, y, r, m), [x, -d, d]], up(x, y + r, -d * 2 - m.w * 0.42, m), 2 * x, "o", "o"); },
  "-": (m) => g([level(0, m.h * 0.5, -m.h * 0.5, m)], [], flat(0, m.h * 0.5, -m.h * 0.5, m), m.h * 0.5, "s", "s"),
};
function vee(n: number, H: number, d: number, m: M): Glyph { const k = half(m, [0, 0], [d, H]), parts: Part[] = [], lines: Line[] = []; for (let i = 0; i < 2 * n; i++) { const a: P = [k + i * d, i % 2 ? 0 : -H], b: P = [k + (i + 1) * d, i % 2 ? -H : 0]; parts.push(slant(a, b, m, `slant${i + 1}`)); lines.push([a, b]); } return g(parts, [], lines, 2 * k + 2 * n * d, "o", "o"); }
function cross(H: number, W: number, m: M): Glyph { const k = half(m, [0, 0], [W - 1.2 * m.w, H]); return g([slant([k, -H], [W - k, 0], m, "down"), slant([W - k, -H], [k, 0], m, "up")], [], [[[k, -H], [W - k, 0]], [[W - k, -H], [k, 0]]], W, "o", "o"); }
function zed(H: number, W: number, m: M): Glyph { const k = half(m, [0, 0], [W - 1.2 * m.w, H]); return g([level(0, W, -H + m.w / 2, m, "top"), slant([W - k, -H], [k, 0], m), level(0, W, -m.w / 2, m, "foot")], [], [...flat(0, W, -H + m.w / 2, m), ...flat(0, W, -m.w / 2, m), [[W - k, -H], [k, 0]]], W, "o", "o"); }
function teeth(ys: number[], l: number[], m: M): Glyph { const W = m.cap * 0.56; return g([stem(m.w / 2, -m.cap, 0, m), ...ys.map((y, i) => level(m.w / 2, W * l[i]!, y, m, `bar${i + 1}`))], [], [...up(m.w / 2, -m.cap, 0, m), ...ys.flatMap((y) => flat(0, W, y, m))], W, "s", "o"); }
function pee(m: M, leg: boolean): Glyph { const H = m.cap, w = m.w, r1 = H * 0.265, x = w / 2 + H * 0.2, y = -H + r1 + w / 2, p: Part[] = [stem(w / 2, -H, 0, m), { name: "bow", kind: "arc", from: -90, to: 90, shape: join(arcband(x, y, r1, w, -90, 90), bar([w / 2, y - r1], [x + 0.5, y - r1], w), bar([w / 2, y + r1], [x + 0.5, y + r1], w)) }], a: P = [x - H * 0.02, y + r1], b: P = [x + H * 0.24, 0], lines = [...up(w / 2, -H, 0, m), ...flat(0, x, -H + w / 2, m), ...flat(0, x, y + r1, m)]; if (leg) { p.push(slant(a, b, m, "leg")); lines.push([a, b]); } return g(p, both(x, y, r1, m), lines, Math.max(x + r1 + w / 2, leg ? b[0] + half(m, a, b) : 0), "s", leg ? "o" : "r"); }

/** The at sign on one measure: bowl and hook have the radius r, the big ring three times r, so three equal circles stand side by side in it. Middle at x, y.
 *  Parts: bowl, stem, hook, outer. */
export const at = (x: number, y: number, r: number, w: number, end = 52) => {
  const parts: Part[] = [
    { name: "bowl", kind: "ring", shape: ring(x, y, r, w), from: -90 },
    { name: "stem", kind: "bar", shape: bar([x + r, y - r - w / 2], [x + r, y + 0.5], w) },
    { name: "hook", kind: "arc", shape: arcband(x + 2 * r, y, r, w, -40 / r, 180), from: 180, to: 0 },
    { name: "outer", kind: "arc", shape: arcband(x, y, 3 * r, w, end - 360, 0), from: 0, to: end - 360 },
  ];
  const circles: Circle[] = [[x, y, r + w / 2], [x, y, r - w / 2], [x + 2 * r, y, r + w / 2], [x + 2 * r, y, r - w / 2], [x, y, 3 * r + w / 2], [x, y, 3 * r - w / 2]];
  const lines: Line[] = [[[x + r - w / 2, y - r - w / 2], [x + r - w / 2, y]], [[x + r + w / 2, y - r - w / 2], [x + r + w / 2, y]], [[x, y - r - w / 2], [x + r + w / 2, y - r - w / 2]]];
  return { parts, circles, lines };
};

// pairs that stand too wide on equal sides, in heights of a small letter
const KERN: Record<string, number> = { Ta: -0.16, Te: -0.16, To: -0.16, Tr: -0.08, Tu: -0.08, Ty: -0.1, Va: -0.1, Ve: -0.1, Vo: -0.1, Ya: -0.16, Ye: -0.16, Yo: -0.16, Wa: -0.06, We: -0.06, Wo: -0.06, AV: -0.2, AT: -0.16, AY: -0.18, LT: -0.18, LY: -0.18, Av: -0.08, Ay: -0.08, ra: -0.03, ro: -0.03, re: -0.03, fa: -0.04, fo: -0.04, rn: 0.03 };
export type Word = { parts: (Part & { id: string; letter: number; char: string })[]; guides: (Guide & { id: string; letter: number })[]; base: number; top: number; left: number; right: number; cap: number; shape: Shape; pos: number[] };
export type WordOptions = { x: number; y: number; height: number; weight?: number; align?: "l" | "c" | "r"; gap?: number };
/** A word of parts. `height` of a small letter in px, `weight` of the stroke (0.24 of it), `y` base line. Part ids count the letters from 1: "2.bowl", "2.stem". */
export const word = (text: string, { x, y, height, weight = Math.max(1, Math.round(height * 0.24)), align = "l", gap = 1 }: WordOptions): Word => {
  if (!(weight > height * 0.06)) throw new Error(`word("${text}"): weight is the stroke in px, ${weight} is too thin for height ${height}; leave it out for 0.24 of the height`);
  if (!(weight < height * 0.42)) throw new Error(`word("${text}"): weight ${weight} is too heavy for height ${height}, at most 0.42 of it`);
  const m: M = { h: height, w: weight, r: (height - weight) / 2, cap: height * 1.42, asc: height * 1.5, desc: height * 0.46 };
  const side = { s: height * 0.15, r: height * 0.075, o: height * 0.03 };
  let pen = 0; const raw = [...text].map((c, i) => { if (c === " ") { pen += height * 0.5; return null; } const f = A[c]; if (!f) throw new Error(`word("${text}"): there is no construction for "${c}"${/\d/.test(c) ? "; write numbers as words" : ""}. Letters: ${Object.keys(A).join("")}`); const q = f(m), at0 = i === 0 ? 0 : pen + side[q.l] * gap; pen = at0 + q.width + side[q.r] * gap; return { c, q, at0, end: at0 + q.width }; });
  const width = Math.max(...raw.map((r) => r?.end ?? 0)), dx = Math.round(x - (align === "c" ? width / 2 : align === "r" ? width : 0));
  const mv = ([a, b]: P): P => [a + dx, b + y], parts: Word["parts"] = [], guides: Word["guides"] = [];
  raw.forEach((r, i) => { if (!r) return; const o = (p: P): P => mv([p[0] + r.at0, p[1]]);
    for (const p of r.q.parts) parts.push({ ...p, shape: { ...p.shape, polys: p.shape.polys.map((a) => a.map((b) => b.map(o))), mid: o(p.shape.mid) }, id: `${i + 1}.${p.name}`, letter: i + 1, char: r.c });
    r.q.circles.forEach((c, k) => guides.push({ circle: [...o([c[0], c[1]]), c[2]] as Circle, id: `${i + 1}.circle${k + 1}`, letter: i + 1 }));
    r.q.lines.forEach((l, k) => guides.push({ line: [o(l[0]), o(l[1])], id: `${i + 1}.line${k + 1}`, letter: i + 1 })); });
  const shape: Shape = { polys: parts.flatMap((p) => p.shape.polys), w: [weight], mid: [dx + width / 2, y - height / 2] };
  return { parts, guides, base: y, top: y - height, left: dx, right: dx + width, cap: y - m.cap, shape, pos: raw.map((r) => (r ? dx + r.at0 : NaN)) };
};
export const LETTERS = Object.keys(A).join("");
