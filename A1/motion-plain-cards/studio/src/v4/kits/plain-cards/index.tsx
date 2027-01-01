import { CSSProperties, FC, ReactNode, useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { chance, clamp, CURVES, mix, rgba, tint } from "./ease";
import { build, Built, Film, groundAt, mapping, onSide, order, Pose, poseOf, printed, sideOf, table, Text, view } from "./film";
import { Pt, Shape, typed } from "./type";

export * from "./ease"; export * from "./type"; export * from "./film"; export * from "./places"; export * from "./actions";

const number = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
/** Outline of a card in its own px. Worn corners are blunt and uneven, edges get dents, one corner breaks off. */
const outline = (p: Pose, seed: number): Pt[] => {
  const w = p.w / 2, h = p.hh / 2, k = p.wear, out: Pt[] = [];
  const corners: [number, number, number][] = [[-1, -1, 180], [1, -1, 270], [1, 1, 0], [-1, 1, 90]], arcs = corners.map(([sx, sy, a], n) => {
    const r = Math.min(w, h, p.r * (1 + k * (0.3 + 1.1 * chance(n, seed)))), c = k > 0.55 && n === 1 ? r + (k - 0.55) * 170 : 0, c2 = k > 0.8 && n === 3 ? r + (k - 0.8) * 190 : 0;
    if (c2) return Array.from({ length: 9 }, (_, i): Pt => { const t = i / 8, j = i % 8 ? (chance(i, seed + 7) - 0.5) * 9 * k - Math.sin(Math.PI * t) * 9 : 0; return [mix(-w + c2, -w, t) + j, mix(h, h - c2 * 0.7, t) + j]; });
    if (c) return Array.from({ length: 9 }, (_, i): Pt => { const t = i / 8, j = i % 8 ? (chance(i, seed + 5) - 0.5) * 9 * k - Math.sin(Math.PI * t) * 11 : 0; return [mix(w - c, w, t) + j, mix(-h, -h + c * 0.8, t) + j]; });
    if (r < 1) return [[sx * w, sy * h] as Pt];
    const steps = r > 90 ? 60 : 12; // a large corner, or a round card, needs finer steps or it shows as a polygon
    return Array.from({ length: steps + 1 }, (_, i): Pt => { const t = ((a + (90 / steps) * i) * Math.PI) / 180; return [sx * (w - r) + r * Math.cos(t), sy * (h - r) + r * Math.sin(t)]; });
  });
  arcs.forEach((arc, n) => { const next = arcs[(n + 1) % 4]!, a = arc[arc.length - 1]!, b = next[0]!, level = n % 2 === 0; out.push(...arc);
    for (let i = 1; i < 16; i++) { const t = i / 16, dent = k > 0.3 && chance(i + n * 16, seed + 2) > 0.86 ? k * 6 * chance(i, n + seed) : 0, x = mix(a[0], b[0], t), y = mix(a[1], b[1], t); out.push(level ? [x, y - Math.sign(y) * dent] : [x - Math.sign(x) * dent, y]); } });
  return out;
};
const isDark = (c: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number]; return 0.3 * r + 0.59 * g + 0.11 * b < 90; };
const trace = (c: CanvasRenderingContext2D, pts: Pt[]) => { pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
const shape = (c: CanvasRenderingContext2D, s: Shape, m: (x: number, y: number) => Pt, flat: boolean) => {
  c.beginPath();
  for (const l of s.loops) {
    l.forEach((p, i) => { const q = m(p[0], p[1]); if (!i) { c.moveTo(q[0], q[1]); return; } const o = l[i - 1]!, d = Math.hypot(p[0] - o[0], p[1] - o[1]); if (!flat && d > 30) for (let j = 1; j < d / 15; j++) { const t = (j * 15) / d, r = m(mix(o[0], p[0], t), mix(o[1], p[1], t)); c.lineTo(r[0], r[1]); } c.lineTo(q[0], q[1]); });
    c.closePath();
  }
  c.fill();
};
const words = (c: CanvasRenderingContext2D, t: Text, film: Film, f: number, m: (x: number, y: number) => Pt, flat: boolean, ink: string) => {
  if (f < t.at || (t.out !== undefined && f >= t.out)) return;
  const s = typed(t.say, t.font ?? film.look.font, t.size, { align: t.align, track: t.track ?? film.look.track }), R = ((t.rot ?? 0) * Math.PI) / 180, shift = t.align === "l" ? s.w / 2 : t.align === "r" ? -s.w / 2 : 0;
  const put = (x: number, y: number) => { const a = x + shift; return m(t.x + a * Math.cos(R) - y * Math.sin(R), t.y + a * Math.sin(R) + y * Math.cos(R)); };
  let down = 0; if ((t.how ?? "cut") === "rise") { down = 1 - CURVES.soft(clamp((f - t.at + 1) / 11)); if (t.out !== undefined) down = Math.max(down, CURVES.leave(clamp((f - t.out + 7) / 6))); }
  c.save(); c.fillStyle = t.color ?? ink;
  if (down > 0.001) { const a = s.w / 2 + t.size * 0.2, y0 = -s.h / 2 - t.size * 0.3, y1 = s.h / 2 + t.size * 0.3; c.beginPath(); trace(c, [put(-a, y0), put(a, y0), put(a, y1), put(-a, y1)]); c.clip(); const d = down * (s.h + t.size * 0.6); shape(c, s, (x, y) => put(x, y + d), flat); } else shape(c, s, put, flat);
  c.restore();
};
const paintCard = (c: CanvasRenderingContext2D, b: Built, made: Built["cards"][number], f: number, Q: number) => {
  const { film } = b, { look } = film, id = made.card.id, p = poseOf(b, id, f), cam = view(film, f), m = mapping(p, film, cam), back = m.face < 0, thick = look.thick ?? 12, seed = number(id);
  const rim = outline(p, seed), near = back ? thick : 0, far = thick - near, top = rim.map(([u, v]) => m(u, v, near));
  const xs = top.map((q) => q[0]), ys = top.map((q) => q[1]); if (Math.max(...xs) < -160 || Math.min(...xs) > 1240 || Math.max(...ys) < -260 || Math.min(...ys) > 2080) return;
  const side = sideOf(made, back, f, look), tired = p.wear * 0.16, base = tint(side.color, look.ink, tired * 0.55), dark = tint(base, tint(look.ink, "#000000", 0.2), 0.3);
  // what shrinks to a point loses its line and its shadow on the way
  const small = clamp(p.s * 2);
  // shadow: the outline thrown on what lies below, softer and paler with the height
  const over = p.h + Math.abs(Math.sin((p.turn * Math.PI) / 180)) * p.w * 0.25 + (p.bend + p.curl) * 0.25, sm = mapping(p, film, cam, true);
  // (drawn far outside the picture, only its blur falls into it: much quicker than a filter over the whole canvas)
  c.save(); c.shadowColor = rgba(look.shadow ?? tint(look.ground, "#000000", 0.72), (0.34 - 0.2 * clamp(over / 500)) * small * small); c.shadowBlur = 2 * (5 + over * 0.075) * Q * cam[2]; c.shadowOffsetX = 6000 * Q; c.fillStyle = "#000"; c.beginPath(); trace(c, rim.map(([u, v]) => { const q = sm(u, v, far); return [q[0] - 6000, q[1]] as Pt; })); c.fill(); c.restore();
  // a fine dark line all round keeps a card apart from one of the same colour under it
  c.strokeStyle = look.line && isDark(side.color) ? look.line : rgba(tint(base, look.shadow ?? "#1A1008", 0.42), 0.8); c.lineWidth = 3 * small; c.beginPath(); trace(c, top); c.stroke();
  // the edge: the card seen from its side
  const other = rim.map(([u, v]) => m(u, v, far)), gap = Math.hypot(top[0]![0] - other[0]![0], top[0]![1] - other[0]![1]), n = Math.max(1, Math.ceil(gap / 1.2));
  c.fillStyle = dark; for (let i = 0; i < n; i++) { c.beginPath(); trace(c, other.map((q, j) => [mix(q[0], top[j]![0], i / n), mix(q[1], top[j]![1], i / n)] as Pt)); c.fill(); }
  // the face
  const T = (p.turn * Math.PI) / 180, lean = Math.sin(T) * Math.sign(Math.cos(T) || 1), tone = (k: number) => (k > 0 ? tint(base, "#ffffff", k) : tint(base, look.ink, -k));
  const flat = -0.16 * (1 - Math.abs(Math.cos(T))) - 0.1 * lean * Math.cos((p.axis * Math.PI) / 180);
  if (p.bend || p.curl) {
    const D = (p.side * Math.PI) / 180, du = p.curl ? Math.cos(D) * p.w / 2 : 0, dv = p.curl ? Math.sin(D) * p.hh / 2 : p.hh / 2, a = m(-du, -dv, near), z = m(du, dv, near), g = c.createLinearGradient(a[0], a[1], z[0] + 0.01, z[1]);
    for (let i = 0; i <= 10; i++) { const t = (i / 10) * 2 - 1, slope = (p.bend * 2 * t) / (p.hh / 2) + (p.curl ? (p.curl * 2 * Math.max(0, (t + 0.35) / 1.35)) / (1.35 * Math.hypot(du, dv)) : 0); g.addColorStop(i / 10, tone(clamp(flat - slope * 0.2, -0.24, 0.12))); }
    c.fillStyle = g;
  } else c.fillStyle = tone(flat);
  c.beginPath(); trace(c, top); c.fill();
  c.save(); c.beginPath(); trace(c, top); c.clip();
  const on = onSide(p, back, side), put = (x: number, y: number) => { const [u, v] = on(x, y); return m(u, v, near); };
  const s = printed(made, back, f, p, film);
  if (s && Math.abs(m.face) > 0.02) { c.fillStyle = side.ink; shape(c, s, put, m.flat); }
  const bare = (x: number, y: number) => { const A = 2 * ((p.axis * Math.PI) / 180), u = back ? -Math.cos(A) * x - Math.sin(A) * y : x, v = back ? -Math.sin(A) * x + Math.cos(A) * y : y; return m(u, v, near); };
  for (const t of film.texts ?? []) if (t.on === id && !!t.back === back) words(c, t, film, f, bare, m.flat, side.ink);
  if (p.wear > 0.02) {
    const fold = (u: number, v: number) => m(u, v, near); // a fold goes through the card: on the back it is at the same corner
    c.lineCap = "round";
    const folds: [number, number, number, number, number][] = [[0.18, -0.5, 0.3, 0.16, 0.5], [0.4, 0.1, -0.5, 0.5, -0.1], [0.62, -0.5, -0.2, 0.5, 0.06]];
    for (const [from, x0, y0, x1, y1] of folds) { if (p.wear < from) continue; const k = clamp((p.wear - from) / 0.25 + 0.4), P = Array.from({ length: 15 }, (_, i) => { const t = i / 14, j = i && i < 14 ? (chance(i, seed + from * 50) - 0.5) * 7 : 0; return fold(mix(x0, x1, t) * p.w * 1.02 + j, mix(y0, y1, t) * p.hh * 1.02 + j); });
      const line = (dx: number, dy: number, col: string, w: number) => { c.strokeStyle = col; c.lineWidth = w * p.s * cam[2]; c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0] + dx, q[1] + dy) : c.moveTo(q[0] + dx, q[1] + dy))); c.stroke(); };
      // the print breaks along the fold, then the fold itself
      c.strokeStyle = tone(0); for (let i = 0; i < 20 * k; i++) { const t = chance(i, seed + from * 90), off = (chance(i, seed + 3) - 0.5) * 20 * k, l = 8 + 30 * chance(i, seed + 4), dx = (x1 - x0) * p.w, dy = (y1 - y0) * p.hh, n = Math.hypot(dx, dy), x = mix(x0, x1, t) * p.w - (dy / n) * off, y = mix(y0, y1, t) * p.hh + (dx / n) * off, q0 = fold(x, y), q1 = fold(x + (dx / n) * l, y + (dy / n) * l); c.lineWidth = (2 + 5 * chance(i, seed + 8)) * (1 - Math.abs(off) / 16) * p.s * cam[2]; c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.stroke(); }
      const dx = (x1 - x0) * p.w, dy = (y1 - y0) * p.hh, n = Math.hypot(dx, dy), nx = -dy / n, ny = dx / n, ends = [-0.3, 1.3] as const, band = [...ends.map((t) => fold(mix(x0, x1, t) * p.w, mix(y0, y1, t) * p.hh)), ...[...ends].reverse().map((t) => fold(mix(x0, x1, t) * p.w + nx * 54 * k, mix(y0, y1, t) * p.hh + ny * 54 * k))];
      c.fillStyle = (() => { const a = P[7]!, b0 = fold(((x0 + x1) / 2) * p.w * 1.02 + nx * 54 * k, ((y0 + y1) / 2) * p.hh * 1.02 + ny * 54 * k), g = c.createLinearGradient(a[0], a[1], b0[0], b0[1]); g.addColorStop(0, rgba("#000000", 0.34 * k)); g.addColorStop(1, rgba("#000000", 0)); return g; })(); c.beginPath(); trace(c, band); c.fill();
      line(0, 0, tone(0.26), 5 * k + 1); }
  }
  c.restore();
};
/** All cards of a film on a transparent ground. */
export const Cards: FC<{ film: Film; f: number; style?: CSSProperties }> = ({ film, f, style }) => {
  const ref = useRef<HTMLCanvasElement>(null), b = build(film);
  useLayoutEffect(() => {
    const c = ref.current!.getContext("2d")!, Q = c.canvas.width / 1080, cam = view(film, f);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.setTransform(Q, 0, 0, Q, 0, 0);
    const t = table(cam); for (const w of film.texts ?? []) if (!w.on) words(c, w, film, f, t, true, film.look.ink);
    for (const m of order(b, f)) paintCard(c, b, m, f, Q);
  });
  const Q = typeof window !== "undefined" && window.devicePixelRatio < 1 ? 1 : 2;
  return <canvas ref={ref} width={1080 * Q} height={1920 * Q} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, ...style }} />;
};
/** The whole film. Children lie above the cards. */
export const CardFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => <AbsoluteFill style={{ background: groundAt(film, f) }}><Cards film={film} f={f} />{children}</AbsoluteFill>;
