import { FC, ReactNode } from "react";
import { AbsoluteFill, getInputProps } from "remotion";
import { clamp, leave, lin, soft } from "./ease";
import type { Band, Cover, Disc, Film, Hand, Ring, Say, Ticks } from "./film";
import { DEG, drawRing, eyeOf, indexOf, inkOf, rotOf, stateOf, styleOf } from "./rings";
import { layout, startX } from "./type";

export * from "./ease";
export * from "./film";
export * from "./rings";
export { addFace, layout } from "./type";

type P = { film: Film; f: number };
const xy = (r: number, deg: number) => `${(r * Math.sin(deg * DEG)).toFixed(3)} ${(-r * Math.cos(deg * DEG)).toFixed(3)}`;
/** Open arc from a to b, clockwise, in degrees from the top. */
export const arc = (r: number, a: number, b: number) => {
  if (Math.abs(b - a) >= 359.99) return `M${xy(r, a)}A${r} ${r} 0 1 1 ${xy(r, a + 180)}A${r} ${r} 0 1 1 ${xy(r, a)}`;
  const s = b > a ? 1 : 0;
  return `M${xy(r, a)}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${s} ${xy(r, b)}`;
};

/** Copies of one turning part over the time the shutter is open, so that fine type streaks and does not flicker. */
const Smear: FC<P & { name: string; r: number; size: number; children: (turn: number) => ReactNode }> = ({ film, f, name, r, size, children }) => {
  const now = rotOf(film, f, name), was = rotOf(film, f - 0.45, name), px = Math.abs(now - was) * DEG * r * eyeOf(film, f).zoom;
  const n = px > size * eyeOf(film, f).zoom * 0.16 ? Math.min(26, 2 + Math.ceil(px / Math.max(3, size * eyeOf(film, f).zoom * 0.03))) : 1;
  if (n === 1 || indexOf(film).parts.get(name)!.turns.some((t) => t.curve === "cut" && f >= t.at && f < t.at + 1)) return <>{children(0)}</>;
  return <>{Array.from({ length: n }, (_, i) => <g key={i} fillOpacity={Math.min(1, 1.7 / n)} strokeOpacity={Math.min(1, 1.7 / n)}>{children((was - now) * (i / (n - 1)))}</g>)}</>;
};

export const RingOf: FC<P & { name: string }> = ({ film, f, name }) => {
  const r = stateOf<Ring>(film, f, name);
  if (!r.on) return null;
  const words = drawRing(film, f, name);
  return (
    <g transform={`translate(${r.at[0]} ${r.at[1]})`} opacity={r.alpha < 0.999 ? r.alpha : undefined}>
      <Smear film={film} f={f} name={name} r={r.r} size={r.size}>
        {(t) => words.map((w) => <path key={w.key} d={w.d} fill={w.color} transform={w.turn + t ? `rotate(${(w.turn + t).toFixed(4)})` : undefined} />)}
      </Smear>
    </g>
  );
};

export const BandOf: FC<P & { name: string }> = ({ film, f, name }) => {
  const b = stateOf<Band>(film, f, name) as Band & { rot: number; on: boolean; at: [number, number]; alpha: number; open: number; part: number; color: string };
  if (!b.on || b.part < 0.0005 || b.r < 0.05) return null;
  const from = (b.from ?? (b.open > 0 || indexOf(film).parts.get(name)!.changes.some((c) => c.open !== undefined) ? -180 : 0)) + b.rot;
  let d = arc(b.r, from, from + 360 * clamp(b.part));
  if (b.open > 0.0005) {   // the same unrolling as the type; `from` is then -180, cut opposite the reading place
    const down = b.read === "bottom" ? -1 : 1, k = Math.min(b.open, 0.99999), R = b.r / (1 - k), n = 160;
    d = Array.from({ length: n + 1 }, (_, i) => { const a = (((from + (360 * b.part * i) / n) * DEG) * b.r) / R; return `${i ? "L" : "M"}${(R * Math.sin(a)).toFixed(2)} ${(down * (R - b.r - R * Math.cos(a))).toFixed(2)}`; }).join("");
  }
  return <path d={d} transform={`translate(${b.at[0]} ${b.at[1]})`} fill="none" stroke={b.color} strokeWidth={b.w} strokeLinecap={b.part >= 0.9999 && b.open < 0.001 ? "butt" : b.cap ?? "butt"} opacity={b.alpha} />;
};

export const TicksOf: FC<P & { name: string }> = ({ film, f, name }) => {
  const t = stateOf<Ticks>(film, f, name) as Ticks & { rot: number; on: boolean; at: [number, number]; alpha: number; part: number; color: string };
  if (!t.on) return null;
  const small: string[] = [], big: string[] = [], n = Math.round(t.n * t.part);
  for (let i = 0; i < n; i++) { const e = t.every && i % t.every.n === 0, a = (360 * i) / t.n; (e ? big : small).push(`M${xy(t.r, a)}L${xy(t.r - (e ? t.every!.len : t.len), a)}`); }
  return (
    <g transform={`translate(${t.at[0]} ${t.at[1]})`} opacity={t.alpha}>
      <Smear film={film} f={f} name={name} r={t.r} size={40}>{(q) => <g transform={`rotate(${(t.rot + q).toFixed(4)})`} fill="none"><path d={small.join("")} stroke={t.color} strokeWidth={t.w} />{t.every && <path d={big.join("")} stroke={t.every.color ? inkOf(film, t.every.color) : t.color} strokeWidth={t.every.w ?? t.w} />}</g>}</Smear>
    </g>
  );
};

export const HandOf: FC<P & { name: string }> = ({ film, f, name }) => {
  const h = stateOf<Hand>(film, f, name);
  if (!h.on) return null;
  const from = h.trace?.from ?? 0, a = h.rot;
  return (
    <g transform={`translate(${h.at[0]} ${h.at[1]})`} opacity={h.alpha}>
      {h.trace && Math.abs(a - from) > 0.05 && <path d={arc(h.trace.r, from, from + clamp(a - from, -360, 360))} fill="none" stroke={h.trace.color ? inkOf(film, h.trace.color) : h.color} strokeWidth={h.trace.w} />}
      {Math.abs(h.r1 - h.r0) > 0.5 && <path d={`M0 ${-h.r0}L0 ${-h.r1}`} transform={`rotate(${a.toFixed(4)})`} stroke={h.color} strokeWidth={h.w} strokeLinecap={h.cap ?? "butt"} />}
      {h.dot ? <circle r={h.dot} fill={h.color} /> : null}
    </g>
  );
};

export const CoverOf: FC<P & { name: string }> = ({ film, f, name }) => {
  const c = stateOf<Cover>(film, f, name);
  if (!c.on) return null;
  const a = c.hole[1] + c.rot, b = c.hole[0] + c.rot + 360, big = b - a > 180 ? 1 : 0, R = c.r1, r = Math.max(c.r0, 0.01);
  const full = b - a >= 359.99;
  const d = full ? `${arc(R, 0, 360)}Z${arc(r, 0, 360)}Z` : `M${xy(R, a)}A${R} ${R} 0 ${big} 1 ${xy(R, b)}L${xy(r, b)}A${r} ${r} 0 ${big} 0 ${xy(r, a)}Z`;
  return (
    <g transform={`translate(${c.at[0]} ${c.at[1]})`} opacity={c.alpha}>
      <path d={d} fill={c.color} fillRule="evenodd" />
      {c.line && !full ? <path d={`M${xy(r, a)}L${xy(R, a)}A${R} ${R} 0 0 0 ${xy(R, b - 360)}L${xy(r, b)}${c.r0 > 0 ? `A${r} ${r} 0 0 1 ${xy(r, a)}` : ""}Z`} fill="none" stroke={inkOf(film, c.lineColor)} strokeWidth={c.line} /> : null}
    </g>
  );
};

export const DiscOf: FC<P & { name: string }> = ({ film, f, name }) => {
  const d = stateOf<Disc>(film, f, name);
  return d.on && d.r > 0.05 ? <circle cx={d.at[0]} cy={d.at[1]} r={d.r} fill={d.color} opacity={d.alpha} /> : null;
};

/** Largest radius a disc has while a word lies on it. */
const largest = (film: Film, name: string, from: number, to: number) => Math.max(1, stateOf<Disc>(film, from, name).r, ...indexOf(film).parts.get(name)!.changes.filter((c) => c.r !== undefined && c.at < to && c.at + (c.len ?? 18) > from).map((c) => c.r!));
/** One level word or line of `says`. y is the baseline of the first line. */
export const SayOf: FC<P & { say: Say }> = ({ film, f, say: s }) => {
  if (f < s.in || f >= (s.out ?? film.frames)) return null;
  const st = styleOf(film, { ...s, track: s.track ?? (s.size > 110 ? -0.03 : -0.015) }), lead = (s.lead ?? 1.06) * s.size, rows = s.say.split("\n"), out = s.out ?? Infinity;
  const come = s.how === "rise" ? soft(f, s.in, 11) : 1, go = s.leave === "rise" ? leave(f, out - 7, 7) : 0;
  const o = (s.how === "fade" ? lin(f, s.in - 1, s.in + 4) : 1) * (s.leave === "fade" ? 1 - lin(f, out - 5, out) : 1);
  const id = `say${(s.say + s.in).replace(/[^a-z0-9]/gi, "")}${Math.round(s.y + 2000)}`, moves = come < 0.9995 || go > 0;
  const base = s.with ? stateOf<{ name: string; r?: number }>(film, f, s.with) : null;
  if (base && !base.on) return null;
  const full = base?.kind === "disc" ? largest(film, s.with!, s.in, out) : 1;
  const k = base?.kind === "disc" && s.grow !== false ? base.r! / (s.grow || full) : 1;
  return (
    <g opacity={o < 0.999 ? o : undefined} transform={base ? `translate(${base.at[0]} ${base.at[1]}) rotate(${base.rot})${k !== 1 ? ` scale(${k})` : ""}` : undefined}>
      {rows.map((row, i) => {
        const l = layout(row, st), x = startX(l, s.x, s.align ?? "c"), y = s.y + i * lead, h = l.bottom - l.top + s.size * 0.12;
        const body = <g fill={inkOf(film, s.color)} transform={`translate(${x.toFixed(2)} ${(y + (1 - come) * h - go * h).toFixed(2)})`}>{l.glyphs.map((g) => <path key={g.i} d={g.d} transform={`translate(${g.x.toFixed(2)} 0)`} />)}</g>;
        return moves ? <g key={i}><clipPath id={id + i}><rect x={x + l.x0 - 20} y={y + l.top - s.size * 0.05} width={l.x1 - l.x0 + 40} height={h} /></clipPath><g clipPath={`url(#${id}${i})`}>{body}</g></g> : <g key={i}>{body}</g>;
      })}
    </g>
  );
};

const Z = { disc: 0, ticks: 1, band: 2, ring: 3, hand: 4, cover: 5 } as const;
const partZ = (film: Film, name: string) => { const p = indexOf(film).parts.get(name); if (!p) throw new Error(`a word lies on "${name}", but no part is called that`); return (p.part.z as number | undefined) ?? Z[p.kind]; };
/** Everything of a film that lies in the world, in order of `z`: discs 0, ticks 1, bands 2, rings 3, hands 4, covers 5, words of the world 6. */
export const Parts: FC<P & { only?: string[] }> = ({ film, f, only }) => {
  const all: { z: number; node: ReactNode }[] = [...indexOf(film).parts.values()].filter((p) => !only || only.includes(p.part.name)).map(({ kind, part }) => {
    const p = { film, f, name: part.name };
    return { z: (part.z as number | undefined) ?? Z[kind], node: kind === "ring" ? <RingOf key={part.name} {...p} /> : kind === "band" ? <BandOf key={part.name} {...p} /> : kind === "ticks" ? <TicksOf key={part.name} {...p} /> : kind === "hand" ? <HandOf key={part.name} {...p} /> : kind === "cover" ? <CoverOf key={part.name} {...p} /> : <DiscOf key={part.name} {...p} /> };
  });
  if (!only) (film.says ?? []).forEach((s, i) => { if (s.on === "world" || s.with) all.push({ z: s.z ?? (s.with ? partZ(film, s.with) + 0.01 : 6), node: <SayOf key={`say${i}`} film={film} f={f} say={s} /> }); });
  return <>{all.sort((a, b) => a.z - b.z).map((q) => q.node)}</>;
};

/** The whole picture: ground, everything seen through the view, then the level words of the screen. `under` lies in the world below all parts, `children` in the world above them, `over` on the screen. */
export const Scene: FC<P & { children?: ReactNode; under?: ReactNode; over?: ReactNode }> = ({ film, f, children, under, over }) => {
  const e = eyeOf(film, f), ground = [...film.grounds].reverse().find(([, at]) => f >= at)?.[0] ?? film.look.ground;
  return (
    <AbsoluteFill style={{ background: ground.startsWith("#") ? ground : inkOf(film, ground) }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", overflow: "hidden" }}>
        <g transform={`${e.rot ? `rotate(${e.rot} 540 820) ` : ""}translate(${e.b[0].toFixed(3)} ${e.b[1].toFixed(3)}) scale(${e.zoom.toFixed(6)})`}>{under}<Parts film={film} f={f} />{children}</g>
        {(film.says ?? []).map((s, i) => (s.on === "world" || s.with ? null : <SayOf key={i} film={film} f={f} say={s} />))}
        {over}
        {getInputProps().guides ? <g fill="none" stroke="#FF00AA" strokeWidth={3}><rect x={70} y={270} width={940} height={1030} /><path d="M500 820H580M540 780V860" /></g> : null}
      </svg>
    </AbsoluteFill>
  );
};
