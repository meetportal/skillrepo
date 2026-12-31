import React from "react";
import { chance, mix } from "./ease";
import { H, W, value, when, worldTime, type Film, type Thread, type WorldSpec } from "./film";
import { layout } from "./type";

const mod = (a: number, n: number) => ((a % n) + n) % n;
/** A smooth line through points (Catmull and Rom). */
export const curveThrough = (p: [number, number][]) => p.slice(1).reduce((d, q, i) => { const a = p[i - 1] ?? p[i]!, b = p[i]!, c = p[i + 2] ?? q; return d + `C${b[0] + (q[0] - a[0]) / 6} ${b[1] + (q[1] - a[1]) / 6} ${q[0] - (c[0] - b[0]) / 6} ${q[1] - (c[1] - b[1]) / 6} ${q[0]} ${q[1]}`; }, `M${p[0]![0]} ${p[0]![1]}`);
/** Surface of water: two long waves that never repeat in step. Same input, same line. */
export const wavePath = (y: number, amp: number, t: number, seed: number, down = H + 200) => {
  const at = (x: number) => y + amp * (Math.sin((x + t) / 172 + seed * 2.1) + 0.45 * Math.sin((x - t * 0.6) / 97 + seed * 4.7));
  let d = `M-40 ${down}L-40 ${at(-40).toFixed(2)}`;
  for (let x = -10; x <= W + 40; x += 30) d += `L${x} ${at(x).toFixed(2)}`;
  return d + `L${W + 40} ${down}Z`;
};

const Threads: React.FC<{ list?: Thread[]; g: number }> = ({ list, g }) => <>{(list ?? []).map((q, i) => {
  const a = q.draw ? value([{ at: q.draw[0], len: q.draw[1] - q.draw[0], v: 1 }], "v", 0, g, [], "hand") : 1;
  const b = q.gone ? value([{ at: q.gone[0], len: q.gone[1] - q.gone[0], v: 1 }], "v", 0, g, [], "hand") : 0;
  if (a <= b) return null;
  return <path key={i} d={q.d ?? curveThrough(q.points!)} pathLength={1} fill="none" stroke={q.color} strokeWidth={q.width} strokeLinecap="round" strokeDasharray={a >= 1 && b <= 0 ? undefined : `0 ${b} ${a - b} 2`} />;
})}</>;

const Kind: React.FC<{ film: Film; w: WorldSpec; t: number; g: number; skip: [number, number][]; f: number; uid: string }> = ({ film, w, t, g, skip, f, uid }) => {
  if (w.kind === "flat") return <rect x={-20} y={-20} width={W + 40} height={H + 40} fill={w.colors[0]} />;
  if (w.kind === "own") return <>{w.draw(t, f)}</>;
  if (w.kind === "water") {
    const band = w.band ?? 190, amp = w.wave ?? 24, n = w.colors.length, v = w.speed ?? 5, rows = Math.ceil((H + 200) / band);
    const lv = w.level, y = lv ? value(lv.keys, "y", H + 260, g, skip) : 0;
    return <>
      <rect x={-20} y={-20} width={W + 40} height={H + 40} fill={w.colors[0]} />
      {Array.from({ length: rows }, (_, i) => <path key={i} d={wavePath(i * band - 40, amp, t * v * (i % 2 ? 1 : 0.72) * (i % 3 === 2 ? -1 : 1), i, i * band + band + 160)} fill={w.colors[(i + 1) % n]} />)}
      {lv && y < H + 120 && <>{lv.edge && <path d={wavePath(y - 26, amp * 1.1, t * v * 1.1 + 200, 9)} fill={lv.edge} />}{lv.world ? <><defs><clipPath id={`${uid}-l`} clipPathUnits="userSpaceOnUse"><path d={wavePath(y, amp * 1.1, t * v * 1.1, 7)} /></clipPath></defs><g clipPath={`url(#${uid}-l)`}><World film={film} name={lv.world} f={f} uid={`${uid}-l`} /></g></> : <path d={wavePath(y, amp * 1.1, t * v * 1.1, 7)} fill={lv.color} />}</>}
    </>;
  }
  if (w.kind === "sky") {
    const a = w.from ?? 0, b = w.to ?? H, n = w.colors.length, h = (b - a) / n, c = w.clouds;
    return <>
      {w.colors.map((q, i) => <rect key={i} x={-20} y={i ? a + i * h : -20} width={W + 40} height={H + 60} fill={q} />)}
      {w.sun && <circle cx={w.sun.x} cy={w.sun.y} r={w.sun.r} fill={w.sun.color} />}
      {c && Array.from({ length: c.n ?? 5 }, (_, i) => {
        const s = (c.size ?? 1) * (0.7 + 0.6 * chance(i, 3)), y = mix(c.from ?? 200, c.to ?? 1500, (i + 0.5) / (c.n ?? 5)), x = mod(chance(i, 5) * 1700 + t * (c.speed ?? 2) * (0.7 + 0.5 * chance(i, 8)), 1700) - 310;
        return <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill={c.color}><rect x={-190} y={-34} width={380} height={68} rx={34} /><rect x={-110} y={-86} width={230} height={86} rx={43} /></g>;
      })}
    </>;
  }
  if (w.kind === "stripes") {
    const band = w.band ?? 120, n = w.colors.length, R = 1250, off = mod(t * (w.speed ?? 3), band * n), k = Math.ceil((2 * R) / band / n) + 1;
    return <g transform={`translate(${W / 2} ${H / 2}) rotate(${w.angle ?? 0})`}><rect x={-R} y={-R} width={2 * R} height={2 * R} fill={w.colors[0]} />{Array.from({ length: k * n }, (_, i) => i % n ? <rect key={i} x={-R} y={-R - band * n + off + i * band} width={2 * R} height={band + (i % n < n - 1 ? 1 : 0)} fill={w.colors[i % n]} /> : null)}</g>;
  }
  if (w.kind === "blend") {
    const L = w.length ?? 1600, cs = [...w.colors, w.colors[0]!], off = t * (w.speed ?? 6);
    return <><defs><linearGradient id={uid} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={L} y2={0} spreadMethod="repeat" gradientTransform={`rotate(${w.angle ?? 0}) translate(${off} 0)`}>{cs.map((c, i) => <stop key={i} offset={i / (cs.length - 1)} stopColor={c} />)}</linearGradient></defs><rect x={-20} y={-20} width={W + 40} height={H + 40} fill={`url(#${uid})`} /></>;
  }
  const size = w.size ?? 150, l = layout(w.text + " ", { size, font: w.font, wdth: w.wdth, wght: 900, track: 0 }), lead = w.lead ?? size * 1.02, one = l.width + size * 0.12, d = l.glyphs.map((p) => ({ d: p.d, x: p.x }));
  return <><rect x={-20} y={-20} width={W + 40} height={H + 40} fill={w.colors[0]} />{Array.from({ length: Math.ceil(H / lead) + 1 }, (_, i) => { const off = mod(t * (w.speed ?? 3) * (i % 2 ? 1 : -1) + i * one * 0.37, one) - one; return <g key={i} transform={`translate(0 ${i * lead + size * 0.76})`} fill={w.colors[1 + (i % (w.colors.length - 1))]}>{Array.from({ length: Math.ceil((W + one) / one) + 1 }, (_, k) => <g key={k} transform={`translate(${off + k * one} 0)`}>{d.map((p, j) => <path key={j} d={p.d} transform={`translate(${p.x} 0)`} />)}</g>)}</g>; })}</>;
};

/** One world, full frame, fixed to the screen. `f` is the film frame; its own time follows `rate` and rewinds. */
export const World: React.FC<{ film: Film; name: string; f: number; uid?: string }> = ({ film, name, f, uid = "w" }) => {
  if (name.startsWith("#")) return <rect x={-20} y={-20} width={W + 40} height={H + 40} fill={name} />;
  const w = film.worlds[name];
  if (!w) throw new Error(`no world "${name}"; there are ${Object.keys(film.worlds).join(", ")}`);
  const { g, skip } = when(film, f);
  return <><Kind film={film} w={w} t={worldTime(film, name, f)} g={g} skip={skip} f={f} uid={`${uid}-${name}`} /><Threads list={w.threads} g={g} /></>;
};
