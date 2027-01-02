import type { FC, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { ease, lin, mix, tint } from "./ease";
import { asideBox, build, type Film, inkOf, type Palette, type Row, rowAt, type Scene, strokeAt } from "./film";

export * from "./film";
export { addFace, fit, widthOf } from "./type";
export { contrast } from "./ease";

const TICK: [number, number][] = [[-0.2, 0.0], [-0.055, 0.15], [0.3, -0.3]];
const partial = (p: [number, number][], t: number) => {
  const seg = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i]![0], q[1] - p[i]![1])), all = seg.reduce((a, b) => a + b, 0);
  let left = all * t, d = `M${p[0]![0]} ${p[0]![1]}`;
  for (let i = 0; i < seg.length && left > 0; i++) { const k = Math.min(1, left / seg[i]!), a = p[i]!, b = p[i + 1]!; d += `L${a[0] + (b[0] - a[0]) * k} ${a[1] + (b[1] - a[1]) * k}`; left -= seg[i]!; }
  return d;
};
const Mark: FC<{ sc: Scene; r: Row; f: number; x: number; y: number; size: number; color: string; tick: (c?: string) => string }> = ({ sc, r, f, x, y, size, color, tick }) => {
  const w = sc.pen, R = 0.305, C = 2 * Math.PI * R;
  return <g transform={`translate(${x} ${y}) scale(${size})`} fill="none" strokeWidth={w}>
    {r.marks.map((m, i) => {
      const k = ease("soft", f, m.at, 14) * (1 - ease("leave", f, m.off, m.offLen ?? 6)); if (k < 0.01 || m.kind === "none") return null;
      if (m.kind === "ring") return <circle key={i} r={R} stroke={color} strokeDasharray={k > 0.995 ? undefined : `${C * k} ${C}`} transform="rotate(-100)" />;
      if (m.kind === "box") { const q = R * 0.94, P = 8 * q; return <path key={i} d={`M${-q} ${-q}H${q}V${q}H${-q}Z`} stroke={color} strokeDasharray={k > 0.995 ? undefined : `${P * k} ${P}`} />; }
      if (m.kind === "dash") return <rect key={i} x={-0.24} y={-w / 2} width={0.48 * k} height={w} fill={color} />;
      if (m.kind === "bar") return <rect key={i} x={0.2} y={-sc.cap / 2 + sc.cap * (1 - k)} width={w * 1.3} height={sc.cap * k} fill={color} />;
      return <circle key={i} r={0.15 * k} fill={color} />;
    })}
    {r.ticks.map((q, i) => { const k = strokeAt(q, f); return k > 0.01 ? <path key={`t${i}`} d={partial(TICK, k)} stroke={tick(q.color)} strokeWidth={w * 1.6} strokeLinejoin="miter" /> : null; })}
  </g>;
};
const RowView: FC<{ sc: Scene; r: Row; f: number; p: Palette; id: string }> = ({ sc, r, f, p, id }) => {
  const q = rowAt(sc, r, f); if (!q.seen || q.open < 0.004) return null;
  const color = inkOf(sc, r, f, p), halo = r.front.some(([a, b]) => f >= a && f < b) || (f > r.seen && sc.film.lists.some((l) => l.front && l.id === r.list)), name = (c: string | undefined) => (c === undefined || c === "accent" ? p.accent : c === "ink" ? p.ink : c);
  // the line a word rolls in, in sizes below and above the base line: in a row of several lines just as high as the lines are apart
  const many = q.words.some((w) => Math.abs(w.y - q.y) > 2), DIP = many ? 0.22 : 0.25, TOP = many ? 0.76 : 0.82;
  const words: ReactNode[] = [], clips: ReactNode[] = [];
  q.words.forEach((w, i) => {
    const s = w.size, rolls = w.roll > 0.002 || w.up > 0.002, dy = (w.roll * (TOP + DIP) - w.up * (TOP + DIP)) * s;
    const path = <path key={i} d={w.run.word.d} transform={`translate(${w.x} ${w.y + dy}) scale(${s / 1000})`} fill={w.run.tints ? inkOf(sc, r, f, p, w.run) : color} {...(halo ? { stroke: p.ground, strokeWidth: 150, paintOrder: "stroke", strokeLinejoin: "round" as const } : {})} />;
    if (!rolls) { words.push(path); return; }
    const c = `${id}w${i}`;
    clips.push(<clipPath key={c} id={c}><rect x={w.x - s * 0.1} y={w.y - TOP * s} width={(w.run.word.x1 + 0.2) * s} height={(TOP + DIP) * s} /></clipPath>);
    words.push(<g key={i} clipPath={`url(#${c})`}>{path}</g>);
  });
  const lines: ReactNode[] = [], live = q.words.filter((w) => w.up < 0.01);
  r.strikes.forEach((k, n) => {
    if (f < k.on || !live.length) return;
    const b = ease("glide", f, k.on, k.len), a = ease("leave", f, k.off, k.offLen); if (a >= 1) return;
    const seg = live.map((w, i) => { const nx = live[i + 1], same = nx && Math.abs(nx.y - w.y) < 2, st = !i || Math.abs(live[i - 1]!.y - w.y) >= 2; return { x0: w.x + w.run.word.x0 * w.size - (st ? 0.07 * w.size : 0), x1: same ? nx.x + nx.run.word.x0 * nx.size : w.x + w.run.word.x1 * w.size + 0.07 * w.size, y: w.y - sc.xh * 0.5 * w.size, h: sc.pen * 1.15 * w.size }; });
    const all = seg.reduce((m, s) => m + s.x1 - s.x0, 0); let from = 0;
    seg.forEach((s, i) => { const L = s.x1 - s.x0, u = Math.max(0, all * a - from), v = Math.min(L, all * b - from); from += L; if (v > u) lines.push(<rect key={`${n}-${i}`} x={s.x0 + u} y={s.y - s.h / 2} width={v - u + (v === L && i < seg.length - 1 ? 0.5 : 0)} height={s.h} fill={tint(p.dim, name(k.color ?? sc.film.look.strike), q.lit * 0.25 + 0.75)} />); });
  });
  const asides = r.aside.map((a, n) => {
    const up = ease("leave", f, a.out, 7); if (f < a.in || up >= 1) return null;
    const b = asideBox(r, f, sc, a), dy = (a.roll.at(f) - up) * 1.3 * b.s, c = `${id}a${n}`;
    return <g key={n}><clipPath id={c}><rect x={b.x - 20} y={b.y - b.s} width={1100} height={1.3 * b.s} /></clipPath><g clipPath={`url(#${c})`}>{a.words.map((w, i) => <path key={i} d={w.d} transform={`translate(${b.x + w.x * b.s} ${b.y + dy}) scale(${b.s / 1000})`} fill={color} />)}</g></g>;
  });
  const turn = [q.heave ? `rotate(${q.heave} ${q.markX} ${q.y + r.wrapAt.length * 0.98 * q.size})` : "", q.tilt ? `rotate(${q.tilt} ${q.markX} ${q.markY})` : "", q.open < 0.999 ? `translate(0 ${q.y}) scale(1 ${q.open}) translate(0 ${-q.y})` : ""].join(" ").trim();
  // a mover covers what it passes: the other row goes under it and comes out again, letters never mix
  const end = Math.max(q.x, ...q.words.map((w) => w.x + w.run.word.x1 * w.size)), home = r.x.at(f) - sc.hang * q.size, left = (q.markX - home > 0.65 * q.size ? q.markX : Math.min(q.markX, home)) - 0.42 * q.size, plate = r.plate.some(([a, b]) => f >= a && f < b) ? <rect x={left} y={q.y - 0.84 * q.size} width={end - left + 0.2 * q.size} height={1.1 * q.size} fill={p.ground} /> : null;
  return <g transform={turn || undefined}>
    {plate}{clips}{q.markOn > 0.01 ? <Mark sc={sc} r={r} f={f} x={q.markX} y={q.markY} size={q.size * q.markOn} color={color} tick={(c) => tint(p.dim, name(c ?? sc.film.look.tick), q.lit * 0.75 + 0.25)} /> : null}{words}{lines}{asides}
  </g>;
};
const Pointer: FC<{ sc: Scene; f: number; p: Palette }> = ({ sc, f, p }) => {
  const k = sc.pointer.findLastIndex((q) => f >= q.at); if (k < 0) return null;
  const spot = (id: string) => { const q = rowAt(sc, sc.rows.get(id)!, f); return [q.markX, q.markY, q.size] as const; };
  const now = sc.pointer[k]!, was = sc.pointer[k - 1]?.row ?? null, t = ease("glide", f, now.at, now.len);
  if (!now.row && !was) return null;
  const b = spot((now.row ?? was)!), a = now.row && was ? spot(was) : b, s = !now.row ? 1 - lin(f, now.at, now.len) : was ? 1 : t;
  return <circle cx={mix(a[0], b[0], t)} cy={mix(a[1], b[1], t)} r={0.15 * mix(a[2], b[2], t) * s} fill={p.accent} />;
};
/** Everything of one film at frame f. Children lie above it. */
export const ListFilm: FC<{ film: Film; f: number; id?: string; children?: ReactNode }> = ({ film, f, id = "l", children }) => {
  const sc = build(film), rows = [...sc.rows.values()], front = (r: Row) => (r.front.some(([a, b]) => f >= a && f < b) ? 2 : film.lists.some((l) => l.front && l.id === r.list) ? 1 : 0);
  const order = rows.map((r, i) => [front(r), i, r] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((q) => q[2]);
  const layer = (p: Palette, n: number) => <>
    <rect width={1080} height={1920} fill={p.ground} />
    {order.map((r) => <RowView key={r.id} sc={sc} r={r} f={f} p={p} id={`${id}${n}-${r.id}`} />)}
    <Pointer sc={sc} f={f} p={p} />
  </>;
  const live = sc.palettes.filter((p) => f >= p.at), done = live.findLastIndex((p) => f >= p.at + p.len);
  return <AbsoluteFill>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {live.slice(done).map((p, n) => {
        if (!n) return <g key={p.at}>{layer(p, 0)}</g>;
        const t = ease("glide", f, p.at, p.len), c = `${id}flood${n}`; let shape: ReactNode;
        if (p.from === "below" || p.from === "above") shape = <rect width={1080} height={1920 * t} y={p.from === "below" ? 1920 * (1 - t) : 0} />;
        else { const q = rowAt(sc, sc.rows.get(p.from!)!, f), far = Math.hypot(Math.max(q.markX, 1080 - q.markX), Math.max(q.markY, 1920 - q.markY)) + 4; shape = <circle cx={q.markX} cy={q.markY} r={mix(q.size * 0.25, far, t)} />; }
        return <g key={p.at}><clipPath id={c}>{shape}</clipPath><g clipPath={`url(#${c})`}>{layer(p, n)}</g></g>;
      })}
    </svg>
    {children}
  </AbsoluteFill>;
};
