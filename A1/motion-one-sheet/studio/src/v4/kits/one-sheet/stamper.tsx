import { FC, useId } from "react";
import { clamp, glide, lin, mix, tint } from "./ease";
import { Film, Solved } from "./film";
import { P2 } from "./paper";
import { layout } from "./type";

/** One block that goes from place to place and stamps in each: a row of prints in one gesture. */
export type Hit = { at: number; /** middle of the print, sheet pixels */ x: number; y: number; /** degrees as you see it, also on the back */ rot?: number; hold?: number };
const REACH = 16;
/** Place and height of the block on frame f. It comes from `from` (px away), falls in 4, rests, and swings on to the next place; between two places it rises only as far as the time allows. */
export const stamperAt = (hits: Hit[], f: number, high = 420) => {
  const first = hits[0]!, last = hits[hits.length - 1]!, hold = (h: Hit) => h.hold ?? 3;
  if (f <= first.at) return { x: first.x, y: first.y, rot: first.rot ?? 0, away: 1 - glide(f, first.at - REACH, 12), z: high * (1 - Math.pow(lin(f, first.at - 4, first.at), 2)) };
  if (f >= last.at + hold(last)) { const u = f - last.at - hold(last); return { x: last.x, y: last.y, rot: last.rot ?? 0, away: Math.pow(clamp((u - 1) / 11), 2), z: high * Math.pow(clamp(u / 7), 1.4) }; }
  const i = hits.findIndex((h, k) => f >= h.at && f < (hits[k + 1]?.at ?? Infinity)), a = hits[i]!, b = hits[i + 1] ?? a;
  const u = b === a ? 0 : lin(f, a.at + hold(a), b.at), t = u * u * (3 - 2 * u), top = Math.min(high, 26 * (b.at - a.at - hold(a)));
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), rot: mix(a.rot ?? 0, b.rot ?? 0, t), away: 0, z: top * Math.pow(Math.sin(Math.PI * u), 0.8) };
};
/** `<Sheet ..>{(s) => <Stamper film={film} s={s} f={f} hits={HITS} w={300} h={170} />}</Sheet>`; every hit needs its print (`how: "stamp", in: at`) and a sound. */
export const Stamper: FC<{ film: Film; s: Solved; f: number; hits: Hit[]; w: number; h: number; r?: number; from?: P2; color?: string }> = ({ film, s, f, hits, w, h, r = 12, from = [500, 1400], color }) => {
  const id = "sr" + useId().replace(/[^a-z0-9]/gi, ""), last = hits[hits.length - 1]!;
  if (!hits.length || f < hits[0]!.at - REACH || f > last.at + (last.hold ?? 3) + 12) return null;
  const { x, y, rot, away, z } = stamperAt(hits, f), look = film.look, a = (rot * Math.PI) / 180;
  const body = color ?? look.tool ?? tint(look.ink, look.ground, 0.25), dark = color ? tint(color, "#000000", 0.35) : look.toolDark ?? tint(body, "#000000", 0.35);
  // facing: the side of the sheet that looks at us
  const p0 = s.view([0, 0, 0]), px = s.view([1, 0, 0]), py = s.view([0, 1, 0]), up = (px[0] - p0[0]) * (py[1] - p0[1]) - (px[1] - p0[1]) * (py[0] - p0[0]) < 0 ? -1 : 1;
  const spot = (u: number, v: number, q: number): P2 => { const m = u * Math.cos(a) - v * Math.sin(a), n = u * Math.sin(a) + v * Math.cos(a), p = s.view([x + m * up, y + n, q * up]); return [p[0] + from[0] * away, p[1] + from[1] * away]; };
  const quad = (q: number, dx = 0, dy = 0) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([u, v]): P2 => { const p = spot(u!, v!, q); return [p[0] + dx, p[1] + dy]; });
  const line = (q: P2[]) => "M" + q.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join("L") + "Z";
  const k = s.pose.s, sh = quad(z, (8 + z * 0.26) * k, (14 + z * 0.42) * k), xs = sh.map((p) => p[0]), ys = sh.map((p) => p[1]), blur = (6 + z * 0.06) * k, m = blur * 3 + r;
  const c = spot(0, 0, z + 60), R = Math.min(w, h) * 0.3 * k * (1 + z / 2400);
  return (
    <g>
      <filter id={id} filterUnits="userSpaceOnUse" x={Math.min(...xs) - m} y={Math.min(...ys) - m} width={Math.max(...xs) - Math.min(...xs) + 2 * m} height={Math.max(...ys) - Math.min(...ys) + 2 * m}><feGaussianBlur stdDeviation={blur} /></filter>
      <path d={line(sh)} fill={tint(look.ground, "#000000", 0.78)} opacity={0.42 - 0.2 * lin(z, 0, 400)} filter={`url(#${id})`} />
      <path d={line(quad(z, 0, 15 * k))} fill={dark} stroke={dark} strokeWidth={r * k} strokeLinejoin="round" />
      <path d={line(quad(z))} fill={body} stroke={body} strokeWidth={r * k} strokeLinejoin="round" />
      <circle cx={c[0] + 5 * k} cy={c[1] + 10 * k} r={R} fill={dark} />
      <circle cx={c[0]} cy={c[1]} r={R} fill={tint(body, "#ffffff", 0.12)} />
    </g>
  );
};
/** The inked face of a stamp as a path, turned about its middle: `{ kind: "path", d: slab(..), how: "stamp", in }`. With `line` only its frame. */
export const slab = (cx: number, cy: number, w: number, h: number, rot = 0, o: { r?: number; line?: number } = {}) => {
  const a = (rot * Math.PI) / 180, K = 0.4477;
  const one = (W: number, H: number, r: number, way: 1 | -1) => {
    const p = (u: number, v: number) => { const x = u * way; return `${(cx + x * Math.cos(a) - v * Math.sin(a)).toFixed(2)} ${(cy + x * Math.sin(a) + v * Math.cos(a)).toFixed(2)}`; }, X = W / 2, Y = H / 2, k = r * K;
    return `M${p(-X + r, -Y)}L${p(X - r, -Y)}C${p(X - k, -Y)} ${p(X, -Y + k)} ${p(X, -Y + r)}L${p(X, Y - r)}C${p(X, Y - k)} ${p(X - k, Y)} ${p(X - r, Y)}L${p(-X + r, Y)}C${p(-X + k, Y)} ${p(-X, Y - k)} ${p(-X, Y - r)}L${p(-X, -Y + r)}C${p(-X, -Y + k)} ${p(-X + k, -Y)} ${p(-X + r, -Y)}Z`;
  };
  const r = o.r ?? 16;
  return one(w, h, r, 1) + (o.line ? one(w - 2 * o.line, h - 2 * o.line, Math.max(1, r - o.line), -1) : "");
};
/** The size at which a line of type is `w` wide, never above `max`: rows of one width. Uses the same letter spacing as `says`. */
export const fit = (text: string, w: number, max: number, st: { font: string; wght?: number; track?: number }) => {
  const at = (track: number) => { const l = layout(text, { size: 100, wght: 600, ...st, track: st.track ?? track }); return (100 * w) / (l.x1 - l.x0); };
  return Math.min(max, at(-0.03) > 110 ? at(-0.03) : Math.min(110, at(-0.015)));
};
