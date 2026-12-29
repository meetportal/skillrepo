/** motion-dot-and-line, the drawing part. A film is the data in score.ts; <Play> draws it. */
import { FC, ReactNode, useId } from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { layout, startX, Style } from "../gradient-flow/type";
import { clamp, Dot, dotAt, Film, Flood, groundAt, inkOf, leave, lin, mix, neck, Path, rowsOf, Say, soft, toScreen, View, viewOf, Wire } from "./core";

export * from "./core";
export { aim, bows, rod, seesaw, toss } from "./rod";

export type Inks = { ink: string; ground: string; accent: string; s: number };
const blend = (a: string, b: string, t: number) => (t <= 0 ? a : t >= 1 ? b : interpolateColors(t, [0, 1], [a, b]));
const shade = (c: Inks, q: { accent?: number; tone?: number }) => blend(blend(c.ink, c.accent, q.accent ?? 0), c.ground, q.tone ?? 0);
const n2 = (v: number) => v.toFixed(2);

/** The visible part of a line as a smooth svg path. */
export const pathD = (p: Path, tail = 0, head = 1): string => {
  const a = clamp(Math.min(tail, head)), b = clamp(Math.max(tail, head)), k = p.length - 1;
  if ((b - a) * k < 0.02) return "";
  const at = (s: number): [number, number] => { const i = Math.min(k - 1, Math.floor(s)), u = s - i; return [mix(p[i]![0], p[i + 1]![0], u), mix(p[i]![1], p[i + 1]![1], u)]; };
  const pts: [number, number][] = [at(a * k)];
  for (let i = Math.floor(a * k) + 1; i < b * k; i++) pts.push(p[i]!);
  pts.push(at(b * k));
  const closed = a === 0 && b === 1 && Math.hypot(p[0]![0] - p[k]![0], p[0]![1] - p[k]![1]) < 0.5, m = pts.length;
  const get = (i: number) => (closed ? pts[(i + m - 1) % (m - 1)]! : pts[clamp(i, 0, m - 1)]!);
  let d = `M${n2(pts[0]![0])} ${n2(pts[0]![1])}`;
  for (let i = 0; i < m - 1; i++) {
    const [p0, p1, p2, p3] = [get(i - 1), pts[i]!, pts[i + 1]!, get(i + 2)];
    d += `C${n2(p1[0] + (p2[0] - p0[0]) / 6)} ${n2(p1[1] + (p2[1] - p0[1]) / 6)} ${n2(p2[0] - (p3[0] - p1[0]) / 6)} ${n2(p2[1] - (p3[1] - p1[1]) / 6)} ${n2(p2[0])} ${n2(p2[1])}`;
  }
  return closed ? d + "Z" : d;
};

/** A line. The weight stays the same at every zoom. */
export const Stroke: FC<{ q: Pick<Wire, "path"> & Partial<Wire>; c: Inks; color?: string }> = ({ q, c, color }) => {
  const d = pathD(q.path, q.tail, q.head);
  if (!d || (q.o ?? 1) <= 0.003 || (q.w ?? 8) < 0.1) return null;
  return <path d={d} fill="none" stroke={color ?? shade(c, q)} strokeWidth={(q.w ?? 8) / c.s} strokeLinecap={q.cap ?? "round"} strokeLinejoin="round" opacity={q.o ?? 1} />;
};

/** A disc or a ring. `before` and `after` are the frames around it: a fast dot stretches along its way, and is round where it lands or turns. */
export const Disc: FC<{ q: Dot; before?: Dot; after?: Dot; c: Inks; color?: string; /** stretch like a dot of this radius */ like?: number }> = ({ q, before, after = q, c, color, like }) => {
  if (q.r < 0.15 || q.o <= 0.003) return null;
  const vx = before ? q.x - before.x : 0, vy = before ? q.y - before.y : 0, wx = after.x - q.x, wy = after.y - q.y;
  const v = vx * wx + vy * wy > 0 ? Math.min(Math.hypot(vx, vy), Math.hypot(wx, wy)) : 0;
  const k = 1 + Math.min(0.32, Math.max(0, v / (like || q.r) - 0.35) * 0.11) * q.flex, dir = v > 0.01 && k > 1 ? (Math.atan2(vy, vx) * 180) / Math.PI : 0;
  const fill = color ?? shade(c, q), w = mix(Math.min(q.r, q.ring / c.s), q.r, clamp(q.fill));
  const ring = q.ring > 0.05 && w < q.r - 0.05;
  return (
    <g transform={`translate(${n2(q.x)} ${n2(q.y)}) rotate(${n2(dir)}) scale(${k.toFixed(4)} ${(1 / Math.sqrt(k)).toFixed(4)}) rotate(${n2(q.rot - dir)}) scale(${q.sx} ${q.sy})`} opacity={q.o}>
      {ring ? <circle r={q.r - w / 2} fill="none" stroke={fill} strokeWidth={w} /> : <circle r={q.r} fill={fill} />}
    </g>
  );
};

/** One sentence of the film, set from outlines. */
export const Sentence: FC<{ f: number; q: Say; type: Style; c: Inks }> = ({ f, q, type, c }) => {
  const first = Array.isArray(q.at) ? q.at[0]! : q.at;
  if (f < first || f >= q.out) return null;
  const gone = q.exit === 0 ? 0 : leave(f, q.out - (q.exit ?? 7), q.exit ?? 7), kind = q.kind ?? "up", fill = shade(c, q);
  const push = q.move?.(f), b = push?.rot ? inkOf(q, type) : null, tilt = b ? ` rotate(${n2(push!.rot!)} ${n2((b.x0 + b.x1) / 2)} ${n2((b.y0 + b.y1) / 2)})` : "";
  return (
    <g fill={fill} opacity={1 - gone} transform={push ? `translate(${n2(push.x)} ${n2(push.y)})${tilt}` : undefined}>
      {rowsOf(q, type).map((r, n) => {
        const l = layout(r.text, r.style), left = startX(l, q.x, q.align ?? "c");
        return l.glyphs.map((g) => {
          const index = r.char + g.i;
          if (q.hide?.includes(index)) return null;
          const word = r.first + (r.text.slice(0, g.i).match(/ /g) ?? []).length;
          const at = q.letters ? q.letters(index) : Array.isArray(q.at) ? q.at[Math.min(word, q.at.length - 1)]! : q.at + word * (q.step ?? 3);
          if (f < at) return null;
          const o = kind === "up" || kind === "fade" ? lin(f, at - 1, at + 5) : 1, dy = kind === "up" ? (1 - soft(f, at, 12)) * 0.26 * r.style.size : 0;
          return <path key={`${n}-${g.i}`} d={q.bare?.includes(index) ? bare(g.d) : g.d} opacity={o} transform={`translate(${n2(left + g.x)} ${n2(r.y + dy)})`} />;
        });
      })}
    </g>
  );
};
/** An i or j without its dot. */
const bare = (d: string) => {
  const parts = d.split("Z").filter(Boolean), top = (s: string) => Math.min(...[...s.matchAll(/-?\d+\.?\d*/g)].map(Number).filter((_, i) => i % 2));
  if (parts.length < 2) return d;
  const out = parts.reduce((a, b) => (top(b) < top(a) ? b : a));
  return parts.filter((p) => p !== out).join("Z") + "Z";
};

type Draw = (f: number, c: Inks) => ReactNode;
type PlayProps = { score: Film; /** own drawing below or above everything, in world coordinates */ under?: Draw; over?: Draw; /** own drawing that stands on the frame */ frame?: Draw; at?: number };

/** Draws a score. Everything, your own drawing too, is inverted exactly at the edge of a flood. */
export const Play: FC<PlayProps> = ({ score, under, over, frame, at }) => {
  const now = useCurrentFrame(), f = at ?? now, id = useId();
  const v = viewOf(score, f), g = groundAt(score, f);
  const inks = (side: "light" | "dark"): Inks => ({ ...score[side], accent: score.accent, s: v.s });
  const world = `translate(540 960) scale(${v.s}) translate(${-v.x} ${-v.y})`;
  const names = Object.keys(score.dots), front = score.front ?? [], wires = Object.keys(score.wires ?? {});
  const drawDot = (name: string, c: Inks) => <Disc key={name} q={dotAt(score, name, f)} before={f > 0 ? dotAt(score, name, f - 1) : undefined} after={dotAt(score, name, f + 1)} like={score.bound?.[name] ? dotAt(score, score.bound[name]!, f).r : undefined} c={c} />;
  const drawWire = (name: string, c: Inks) => {
    const w = score.wires![name]!(f), q = g.flood;
    // the line that swells into the ground comes back thin inside it, unless the film gives its weight itself
    if (q?.how === "swell" && q.line === name && score.wires![name]!(q.at + 1).w > score.wires![name]!(q.at - 1).w * 0.9) return <Stroke key={name} q={{ ...w, w: w.w * lin(g.t, 0.3, 0.7) }} c={c} />;
    return <Stroke key={name} q={w} c={c} />;
  };
  const scene = (c: Inks, skip?: string) => (
    <>
      <g transform={world}>
        {under?.(f, c)}
        {wires.filter((n) => n !== skip && !front.includes(n)).map((n) => drawWire(n, c))}
        {(score.skins ?? []).map(([a, b, reach], i) => { const p = dotAt(score, a, f), d = neck(p, dotAt(score, b, f), reach); return d && <path key={i} d={d} fill={shade(c, p)} />; })}
        {names.filter((n) => !front.includes(n)).map((n) => drawDot(n, c))}
      </g>
      {score.says.map((q, i) => { const s = <Sentence key={i} f={f} q={q} type={score.type} c={c} />; return q.world ? <g key={i} transform={world}>{s}</g> : s; })}
      <g transform={world}>
        {front.filter((n) => n !== skip).map((n) => (score.dots[n] ? drawDot(n, c) : drawWire(n, c)))}
        {over?.(f, c)}
      </g>
      {frame?.(f, c)}
    </>
  );
  const base = inks(g.base), q = g.flood;
  let shape: ReactNode = null, tint = "", next = base, dress: ReactNode = null;
  if (q) {
    next = inks(q.to);
    const cover = (x: number, y: number) => Math.max(...[[0, 0], [1080, 0], [0, 1920], [1080, 1920]].map(([a, b]) => Math.hypot(a! - x, b! - y))) + 8;
    tint = next.ground;
    if (q.how === "half") {
      const e = q.edge(f), p = toScreen(v, e), rim = q.rim ? score.wires?.[q.rim] : undefined;
      if (rim && q.hug && f >= q.hug[0] && f < q.hug[1]) {
        const pts = rim(f).path.map(([x, y]) => toScreen(v, { x, y })), a = pts[0]!, b = pts[pts.length - 1]!, d = Math.hypot(b.x - a.x, b.y - a.y) || 1, deep = q.thick ? q.thick(f) * v.s : 4000, nx = (-(b.y - a.y) / d) * deep, ny = ((b.x - a.x) / d) * deep;
        shape = <path d={`M${[...pts, ...(q.parallel ? [...pts].reverse() : [b, a]).map((o) => ({ x: o.x + nx, y: o.y + ny }))].map((o) => `${n2(o.x)} ${n2(o.y)}`).join("L")}Z`} />;
      } else shape = <rect x={-4000} y={0} width={8000} height={q.thick ? Math.max(0, q.thick(f) * v.s) : 4000} transform={`translate(${n2(p.x)} ${n2(p.y)}) rotate(${n2(e.a)})`} />;
    } else if (q.how === "wipe") {
      const a = q.angle ?? 0, r = (a * Math.PI) / 180, w = Math.abs(1080 * Math.cos(r)) + Math.abs(1920 * Math.sin(r)), t = g.t * g.t * (3 - 2 * g.t);
      shape = <rect x={-w / 2 - 4000} y={-3000} width={4000 + t * w} height={6000} transform={`translate(540 960) rotate(${a})`} />;
    } else if (q.how === "swell") {
      const l = score.wires![q.line]!, pts = l(f).path.map(([x, y]) => toScreen(v, { x, y })), a = pts[0]!, b = pts[pts.length - 1]!, deg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const n = [-Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)] as const, w0 = l(q.at - 1).w / 2, t = g.t, e = t * t * (1.7 - 0.7 * t);
      const side = (k: 1 | -1) => mix(w0, Math.max(...[[0, 0], [1080, 0], [0, 1920], [1080, 1920]].map(([x, y]) => k * ((x! - m.x) * n[0] + (y! - m.y) * n[1]))) + 8, e);
      const bent = Math.max(...pts.map((p) => Math.abs((p.x - a.x) * n[0] + (p.y - a.y) * n[1]))) > 2, off = Math.max(...pts.map((p) => Math.abs((p.x - m.x) * n[0] + (p.y - m.y) * n[1])));
      const far = (k: 1 | -1) => side(k) + off * e, both = [...pts.map((p) => ({ x: p.x + n[0] * far(1), y: p.y + n[1] * far(1) })), ...[...pts].reverse().map((p) => ({ x: p.x - n[0] * far(-1), y: p.y - n[1] * far(-1) }))];
      shape = bent ? <path d={`M${both.map((p) => `${n2(p.x)} ${n2(p.y)}`).join("L")}Z`} /> : <rect x={-4000} width={8000} y={-side(-1)} height={side(-1) + side(1)} transform={`translate(${n2(m.x)} ${n2(m.y)}) rotate(${n2(deg)})`} />;
      tint = blend(shade(base, l(q.at - 1)), next.ground, lin(t, 0, 0.45));
      next = { ...next, ground: tint };
    } else if (q.how === "close") {
      const d = score.dots[q.into]!(f), p = toScreen(v, d), t = soft(f, q.at, q.len ?? 18), r = mix(cover(p.x, p.y), d.r * v.s, t);
      const old = blend(base.ground, shade(next, d), lin(g.t, 0.35, 0.9));
      shape = <path fillRule="evenodd" clipRule="evenodd" d={`M-50 -50H1130V1970H-50ZM${p.x + r} ${p.y}A${r} ${r} 0 1 0 ${p.x - r} ${p.y}A${r} ${r} 0 1 0 ${p.x + r} ${p.y}Z`} />;
      dress = <circle cx={p.x} cy={p.y} r={r} fill={old} opacity={lin(g.t, 0.35, 0.6)} />;
    } else {
      const from = q.from, d = typeof from === "string" ? score.dots[from]!(q.at) : null, p = toScreen(v, typeof from === "string" ? score.dots[from]!(f) : from);
      const t = g.t, r = mix((d?.r ?? 0) * v.s, cover(p.x, p.y), t * t * (1.9 - 0.9 * t));
      shape = <circle cx={p.x} cy={p.y} r={r} />;
      tint = blend(d ? shade(base, d) : base.ink, next.ground, lin(t, 0, 0.45));
      next = { ...next, ground: tint };
    }
  }
  return (
    <AbsoluteFill style={{ background: base.ground, overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {scene(base)}
        {q && (
          <>
            <defs><clipPath id={id}>{shape}</clipPath></defs>
            <g clipPath={`url(#${id})`}><rect width={1080} height={1920} fill={tint} />{scene(next, q.how === "half" ? q.rim : undefined)}</g>
            {dress}
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};
export type { Flood };
