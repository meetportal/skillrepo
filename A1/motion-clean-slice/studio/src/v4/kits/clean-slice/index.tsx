import { FC, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { clamp } from "./ease";
import { Body, Film, backOf, bodyM, byId, cameraAt, fits, flipM, gapAt, inkOf, life, make, partM, partsOf, stateOf } from "./film";
import { Solid, along, css, mul, pathOf } from "./geom";
export * from "./film";
export * from "./forms";
export * from "./acts";
export { addFace, fit, setWord, widthOf } from "./type";
export { CURVES, clamp, mix } from "./ease";

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const blend = (a: string, b: string, t: number) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i]! - v) * clamp(t)).toString(16).padStart(2, "0")).join("");
const Solids: FC<{ gs: Solid[]; fill: string; m?: string; tint?: (i: number) => string | undefined }> = ({ gs, fill, m, tint }) => <g fill={fill} transform={m}>{gs.map((g, i) => <path key={i} d={pathOf(g)} fill={tint?.(i)} fillRule="nonzero" />)}</g>;
const BIG = 4000;

const One: FC<{ film: Film; b: Body; f: number; back?: boolean }> = ({ film, b, f, back }) => {
  const m = make(film, b.id), st = stateOf(film, b.id, f), id = `k-${b.id}`;
  const fill = (i: number) => { const p = st.parts[i]!, a = inkOf(film, p.ink); return p.ink2 ? blend(a, inkOf(film, p.ink2[0]), p.ink2[1]) : a; };
  const lines = m.fams.flatMap((q) => q.lines), running = st.blade.map((q, i) => ({ ...q, l: lines[i]!, h: st.hair[i]! })).filter((q) => q.head > 0 && q.head < 1);
  const tintOf = (ids?: number[]) => (b.tints ? (i: number) => { const k = ids ? ids[i]! : i, c = b.tints![k] ?? b.tints![m.chars[k] ?? ""]; return c ? inkOf(film, c) : undefined; } : undefined);
  /** From where to where the blade is to be seen: the ink of a word, the picture part of a form that is larger than the screen. */
  const reach = (l: (typeof lines)[number], us: [number, number][]): [number, number] => {
    const u = us.map((p) => along(l, p)), a = Math.min(...u) - 2, z = Math.max(...u) + 2, q = m.body.form; if (!q) return [a, z];
    const c = along(l, [m.x, m.y]), w = (Math.abs(l.d[0]) * q.w + Math.abs(l.d[1]) * q.h) / 2 + 20; return [Math.max(a, c - w), Math.min(z, c + w)];
  };
  let body: ReactNode, clip: ReactNode = null;
  const src = back ? backOf(film, b.id)! : null, turned = src ? stateOf(film, src.id, f) : null;
  if (src) {
    const ps = partsOf(m, turned!.hair.some((v) => v > 0) ? st.hair.map(() => m.kerf) : st.hair);
    body = ps.map((p, i) => { const c = Math.cos(Math.PI * turned!.parts[i]!.flip); return c < -0.07 ? <Solids key={i} tint={tintOf(p.ids)} gs={p.glyphs} fill={fill(i)} m={css(mul(partM(film, b.id, i, f, st), flipM(m, p, c)))} /> : null; });
    if (turned!.parts.every((p) => p.flip >= 1) && st.whole) body = <Solids tint={tintOf()} gs={m.glyphs} fill={fill(0)} m={css(bodyM(film, b.id, f, st))} />;
  } else if (st.whole) body = <Solids tint={tintOf()} gs={m.glyphs} fill={fill(0)} m={css(bodyM(film, b.id, f, st))} />;
  else if (running.length && st.parts.every((p) => !p.al[0] && !p.ap[0] && !p.al[1] && !p.ap[1])) {
    // the blade is on its way: whole in front of it, a pointed hair behind it
    const us = m.glyphs.flat(2), one = st.parts.every((p) => p.ink === st.parts[0]!.ink);
    const d = lines.map((l, i) => {
      const q = st.blade[i]!, h = st.hair[i]! / 2; if (q.head <= 0) return "";
      const [a, z] = reach(l, us), lo = Math.min(...us.map((p) => along(l, p))) - 9, hi = Math.max(...us.map((p) => along(l, p))) + 9, P = (s: number, v: number) => `${l.p[0] + l.d[0] * s + l.n[0] * v} ${l.p[1] + l.d[1] * s + l.n[1] * v}`;
      if (q.head >= 1) return `M${P(lo, -h)}L${P(hi, -h)}L${P(hi, h)}L${P(lo, h)}Z`;
      const tip = q.back ? z - (z - a) * q.head : a + (z - a) * q.head, tail = q.back ? hi : lo, sh = ((q.back ? -1 : 1) * (z - a) * q.head) * 0.45;
      return `M${P(tail, -h)}L${P(tip - sh, -h)}L${P(tip, 0)}L${P(tip - sh, h)}L${P(tail, h)}Z`;
    }).join("");
    clip = <clipPath id={id}><path clipRule="evenodd" d={`M${-BIG} ${-BIG}H${BIG * 2}V${BIG * 2}H${-BIG}Z${d}`} /></clipPath>;
    body = <g transform={css(bodyM(film, b.id, f, st))}><g clipPath={`url(#${id})`}>{one ? <Solids tint={tintOf()} gs={m.glyphs} fill={fill(0)} /> : partsOf(m, st.hair.map(() => 0)).map((p, i) => <Solids key={i} tint={tintOf(p.ids)} gs={p.glyphs} fill={fill(i)} />)}</g></g>;
  } else body = partsOf(m, st.hair).map((p, i) => {
    const fl = st.parts[i]!.flip, c = Math.cos(Math.PI * fl);
    return fl > 0 && c <= 0.07 ? null : <Solids key={i} tint={tintOf(p.ids)} gs={p.glyphs} fill={fill(i)} m={css(fl > 0 ? mul(partM(film, b.id, i, f, st), flipM(m, p, c)) : partM(film, b.id, i, f, st))} />;
  });
  // a visible blade: runs on beyond the word and is drawn in after it
  const blade = b.blade && (b.moves ?? []).filter((q) => q.do === "cut" && f >= q.at && f < q.at + (q.len ?? 10) * 1.9).map((q, n) => {
    const t = (f - q.at + 1) / (q.len ?? 10), us = m.glyphs.flat(2), o = b.blade!.over ?? 90;
    return lines.map((l, i) => { const [a0, z0] = reach(l, us), a = a0 - o, z = z0 + o, e = (v: number) => clamp(v), p = e(t), r = e((t - 0.55) / 1.3), [A, B] = q.back ? [z - (z - a) * p, z - (z - a) * r] : [a + (z - a) * r, a + (z - a) * p]; return A < B ? <line key={`${n}-${i}`} x1={l.p[0] + l.d[0] * A} y1={l.p[1] + l.d[1] * A} x2={l.p[0] + l.d[0] * B} y2={l.p[1] + l.d[1] * B} stroke={inkOf(film, b.blade!.ink ?? "signal")} strokeWidth={b.blade!.w ?? 8} /> : null; });
  });
  let wrap: string | undefined;
  if (b.gap) { const g = gapAt(film, b.gap[0], b.gap[1], f), P = (s: number, v: number) => `${(g.edge[0] + g.d[0] * s + g.n[0] * v).toFixed(2)} ${(g.edge[1] + g.d[1] * s + g.n[1] * v).toFixed(2)}`; if (g.wide < make(film, b.gap[0]).kerf * 1.6 || (!b.wipe && !fits(film, b.id, f))) return null; wrap = `M${P(-BIG, 0)}L${P(BIG, 0)}L${P(BIG, g.wide)}L${P(-BIG, g.wide)}Z`; }
  else if (b.with && b.inside) { const pm = make(film, b.with[0]), ps = stateOf(film, b.with[0], f); return <g><defs><clipPath id={`w-${b.id}`}>{partsOf(pm, ps.hair)[b.with[1]]!.glyphs.map((g, i) => <path key={i} d={pathOf(g)} transform={css(partM(film, b.with![0], b.with![1], f, ps))} />)}</clipPath></defs><g clipPath={`url(#w-${b.id})`}>{clip}{body}</g></g>; }
  return <g>{(clip || wrap) && <defs>{clip}{wrap && <clipPath id={`g-${b.id}`}><path d={wrap} /></clipPath>}</defs>}<g clipPath={wrap ? `url(#g-${b.id})` : undefined}>{body}</g>{blade && <g transform={css(bodyM(film, b.id, f, st))}>{blade}</g>}</g>;
};

/** The film. Children lie above it, in screen pixels. */
export const SliceFilm: FC<{ film: Film; f: number; only?: string[]; children?: ReactNode }> = ({ film, f, only, children }) => (
  <AbsoluteFill style={{ background: film.look.ground }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" shapeRendering="geometricPrecision">
      <g transform={css(cameraAt(film, f))}>
        {film.bodies.filter((b) => !only || only.includes(b.id)).map((b) => {
          const [i, o] = life(film, b.id), src = backOf(film, b.id);
          if (f < i || f >= o) return null;
          return <One key={b.id} film={film} b={byId(film, b.id)} f={f} back={!!src} />;
        })}
      </g>
    </svg>
    {children}
  </AbsoluteFill>
);
