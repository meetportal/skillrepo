import { FC, ReactNode, useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { clamp, rgba } from "./ease";
import { Film, groundAt, LIGHT, Fold } from "./film";
import { bounds } from "./shapes";
import { Piece, scene } from "./scene";
import { Pt } from "./type";

export * from "./ease"; export * from "./type"; export * from "./shapes"; export * from "./film"; export * from "./moves"; export { scene } from "./scene";

type C = CanvasRenderingContext2D;
const trace = (c: C, loops: Pt[][], dx = 0, dy = 0) => { c.beginPath(); for (const l of loops) { l.forEach((p, i) => (i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy))); c.closePath(); } };
/** The shadow alone: the form itself is drawn outside the picture. */
const shadow = (c: C, loops: Pt[][], alpha: number, blur: number, dx: number, dy: number, Q: number) => { c.save(); c.shadowColor = rgba("#1A1020", alpha); c.shadowBlur = blur * Q; c.shadowOffsetX = (6000 + dx) * Q; c.shadowOffsetY = dy * Q; c.fillStyle = "#000"; trace(c, loops, -6000, 0); c.fill(); c.restore(); };
const L = [-0.345, -0.537, 0.768] as const, HALF = (() => { const z = L[2] + 1, n = Math.hypot(L[0], L[1], z); return [L[0] / n, L[1] / n, z / n] as const; })();
/** Light on the curl: dark and bright as two gradients along the way of the fold. */
const curlLight = (c: C, p: Piece, sheen: number) => {
  const g = p.map!, m = p.made!, back = p.part === "back", R = (g.pose.rot * Math.PI) / 180, nx = g.n[0] * Math.cos(R) - g.n[1] * Math.sin(R), ny = g.n[0] * Math.sin(R) + g.n[1] * Math.cos(R), side = nx * L[0] + ny * L[1], far = g.c - g.lo;
  const a0 = back ? g.prof.half : 0, a1 = back ? far : Math.min(far, g.prof.half), mid: Pt = [(m.box[0] + m.box[2]) / 2, (m.box[1] + m.box[3]) / 2], um = mid[0] * g.n[0] + mid[1] * g.n[1];
  const P = (a: number): Pt => [mid[0] + g.n[0] * (g.c - um - a), mid[1] + g.n[1] * (g.c - um - a)];
  const S = Array.from({ length: 33 }, (_, i) => { const u = i / 32, e = g.at(P(a0 + (a1 - a0) * u * u)), s = Math.sin(e.t), k = Math.cos(e.t), sg = back ? -1 : 1, lum = sg * (side * s + L[2] * k), sp = Math.pow(Math.max(0, sg * ((nx * HALF[0] + ny * HALF[1]) * s + HALF[2] * k)), 46); return { q: e.q, d: lum - L[2], sp: back ? 0 : Math.max(0, sp - Math.pow(HALF[2], 46)) }; });
  const A = S[0]!.q, Z = S[32]!.q, len = Math.hypot(Z[0] - A[0], Z[1] - A[1]); if (len < 0.5) return;
  const dark = c.createLinearGradient(A[0], A[1], Z[0], Z[1]), light = c.createLinearGradient(A[0], A[1], Z[0], Z[1]);
  let was = 0; for (const s of S) { const t = Math.max(was, clamp(((s.q[0] - A[0]) * (Z[0] - A[0]) + (s.q[1] - A[1]) * (Z[1] - A[1])) / len / len)); was = t; dark.addColorStop(t, rgba("#150F2A", clamp(-s.d * (back ? 0.24 : 0.28), 0, 0.5))); light.addColorStop(t, rgba("#FFFFFF", clamp(Math.max(0, s.d) * 0.55 + s.sp * 0.5 * sheen, 0, 0.6))); }
  for (const q of p.fills) if (q.edge) { trace(c, q.loops); c.globalAlpha = q.alpha ?? 1; c.fillStyle = dark; c.fill(); c.fillStyle = light; c.fill(); c.globalAlpha = 1; }
};
const bubble = (c: C, g: Fold, body: Pt[][]) => { const o = g.pose; if (o.br < 2) return; const q = g.at([o.bx, o.by]).q, r = o.br * g.cam[2] * o.s; c.save(); trace(c, body); c.clip(); for (const [col, sx, sy, k] of [["#150F2A", 0.16, 0.24, 0.2], ["#FFFFFF", -0.3, -0.42, 0.4]] as const) { const d = c.createRadialGradient(q[0] + sx * r, q[1] + sy * r, 0, q[0] + sx * r * 0.5, q[1] + sy * r * 0.5, r * (k > 0.3 ? 0.55 : 1)); if (k > 0.3) { d.addColorStop(0, rgba(col, k)); d.addColorStop(1, rgba(col, 0)); } else { d.addColorStop(0, rgba(col, 0)); d.addColorStop(0.62, rgba(col, 0.03)); d.addColorStop(0.86, rgba(col, k)); d.addColorStop(1, rgba(col, 0)); } c.fillStyle = d; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.fill(); } c.restore(); };
export const paint = (c: C, film: Film, f: number, Q: number) => {
  const sheen = film.look.sheen ?? 0.5, strong = film.look.shadow ?? 0.5;
  for (const p of scene(film, f)) {
    if (p.part === "patch") { c.fillStyle = p.patch! > 0 ? rgba("#FFFFFF", p.patch!) : rgba("#1A1020", -p.patch!); trace(c, p.fills[0]!.loops); c.fill(); continue; }
    const z = p.map?.cam[2] ?? 1, h = (p.high ?? 0) * z;
    const dense = Math.min(...p.fills.filter((q) => q.edge).map((q) => q.alpha ?? 1), 1);
    if (p.shade) { shadow(c, p.shade, dense * strong * (0.62 - 0.34 * clamp(h / 420)), 5 + h * 0.2, 0, 0, Q); const near = p.fills.filter((q) => q.edge).flatMap((q) => q.loops); if (h > 2) shadow(c, near, dense * strong * 0.34, 9 + Math.min(40, h * 0.16), 0, 2, Q); }
    if (p.part === "back") shadow(c, p.fills.filter((q) => q.edge).flatMap((q) => q.loops), dense * strong * 0.5, 16, 0, 2, Q);
    for (const q of p.fills) {
      if (q.edge && p.part === "flat" && !p.shade && (q.alpha ?? 1) > 0.9) shadow(c, q.loops, strong * 0.36, 5 * z, 1.5 * z, 2.5 * z, Q);
      c.globalAlpha = q.alpha ?? 1; c.fillStyle = q.color; trace(c, q.loops); c.fill(); c.globalAlpha = 1;
      if (q.edge && p.part === "flat" && sheen > 0) { const b = bounds(q.loops); if (b[2] - b[0] < 3000) { const g = c.createLinearGradient(b[0], b[1], b[0] + (b[2] - b[0]) * 0.75, b[3]); g.addColorStop(0, rgba("#FFFFFF", 0.15 * sheen)); g.addColorStop(0.5, rgba("#FFFFFF", 0)); trace(c, q.loops); c.fillStyle = p.made?.s.shape.sheet ? "rgba(0,0,0,0)" : g; c.fill(); } }
    }
    if (p.part === "front" || p.part === "back") curlLight(c, p, sheen);
    if (p.part === "flat" && p.map && p.map.pose.br > 1) bubble(c, p.map, p.fills.filter((q) => q.edge).flatMap((q) => q.loops));
  }
};
/** All stickers and ground texts on a transparent ground. */
export const Peel: FC<{ film: Film; f: number }> = ({ film, f }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current!.getContext("2d")!, Q = c.canvas.width / 1080; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.setTransform(Q, 0, 0, Q, 0, 0); paint(c, film, f, Q); });
  const Q = typeof window !== "undefined" && window.devicePixelRatio < 1 ? 1 : 2;
  return <canvas ref={ref} width={1080 * Q} height={1920 * Q} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />;
};
/** The whole film. Children lie above. */
export const PeelFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => <AbsoluteFill style={{ background: groundAt(film, f) }}><Peel film={film} f={f} />{children}</AbsoluteFill>;
