import { FC, ReactNode, useId } from "react";
import { clamp, leave, mix, soft, tint } from "./ease";
import { arcAt, arcPoints, bounds, cameraAt, farthest, Film, Item, kindOf, lineAt, live, Mat, roundOf, seenAt, sizeOf, toneOf, typeOf, wordStarts } from "./film";
import { angleOf, dist, P, polar, sector, Shape, toPath } from "./geo";

export * from "./ease";
export * from "./film";
export * from "./geo";
export * from "./letters";
export { fit, setLine, widthOf } from "./type";
export { FACES } from "./faces";

const css = (m: Mat) => `matrix(${m.map((v) => +v.toFixed(5)).join(" ")})`;
const paths = new WeakMap<Shape, string>();
const dOf = (s: Shape) => { let d = paths.get(s); if (!d) paths.set(s, (d = toPath(s))); return d; };
const many = (p: P[]) => "M" + p.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L");

type Seen = ReturnType<typeof seenAt>[number];
const Say: FC<{ film: Film; s: Seen; f: number; uid: string }> = ({ film, s: { i, gone }, f, uid }) => {
  const { lines, size } = typeOf(film, i), starts = wordStarts(i), how = i.how ?? "rise", color = toneOf(film.look, i.tone, "ink"), len = i.len ?? 10; let n = 0;
  return <>{lines.map(({ t, x, y }, k) => {
    const first = n; n += t.words.length; const clip = `${uid}-${i.id}-${k}`.replace(/[^\w-]/g, "_"), goneBy = i.out?.how ?? (how === "trace" ? "wipe" : how);
    const shown = how === "wipe" || how === "trace" ? soft(f + 1, i.at ?? 0, len) : 1, open = t.box[0] - 20, all = t.width + 40;
    return <g key={k} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
      {i.rule ? <line x1={0} x2={t.width * soft(f + 1, (i.at ?? 0) - 6, 12)} y1={size * 0.1} y2={size * 0.1} stroke={toneOf(film.look, "line", "line")} strokeWidth={film.look.hair ?? 3} opacity={gone > 0 ? 1 - gone : 1} /> : null}
      <clipPath id={clip}><rect x={open + (goneBy === "wipe" ? all * gone : 0)} y={-size * 1.3} width={Math.max(0, all * (how === "wipe" ? shown : 1) - (goneBy === "wipe" ? all * gone : 0))} height={size * 1.3 + Math.max(size * 0.1, t.box[3] + 4)} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        {t.glyphs.map((g, j) => { const at = starts[first + g.word] ?? i.at ?? 0; if (f < at) return null; const dy = (how === "rise" ? size * 1.25 * (1 - soft(f + 1, at, len)) : 0) + (goneBy === "rise" ? size * 1.25 * gone : 0), draw = how === "trace" ? soft(f + 1, at, len) : 1, full = how === "trace" ? leave(f, at + len * 0.6, len * 0.5) : 1;
          return <g key={j} transform={`translate(${g.x.toFixed(2)} ${dy.toFixed(2)}) scale(${t.k.toFixed(5)})`}>{how === "trace" && full < 1 ? <path d={g.d} fill="none" stroke={toneOf(film.look, "line", "line")} strokeWidth={(film.look.hair ?? 3) / t.k} pathLength={1} strokeDasharray={`${draw} 1.01`} /> : null}{full > 0 ? <path d={g.d} fill={color} opacity={full} /> : null}</g>; })}
      </g>
    </g>; })}</>;
};

const Solid: FC<{ film: Film; s: Seen; f: number; uid: string }> = ({ film, s: { i, t, gone, v }, f, uid }) => {
  const s = live(i.solid!, v, f), fill = toneOf(film.look, i.tone, "solid"), how = i.fill ?? "grow", id = `${uid}-${i.id}`.replace(/[^\w-]/g, "_"), d = dOf(s), b = bounds(s), leaving = gone > 0 ? i.out?.how ?? (how === "cut" ? "grow" : how) : "", body = <path d={d} fill={fill} fillRule="evenodd" />;
  const part = (kind: string, k: number): { clip?: ReactNode; scale?: [P, number] } => {
    const from = typeof i.from === "number" ? i.from : undefined, p = Array.isArray(i.from) ? i.from : undefined;
    if (k >= 1) return {};
    if (kind === "sweep") { const c = i.about ?? s.mid, a = from ?? -90, e = i.to ?? a + 360, r = farthest(s, c), pad = Math.abs(e - a) < 359 ? 0.6 * Math.sign(e - a) : 0, z = mix(a - pad, e + pad, k); return Math.abs(z - a) < 0.05 ? { clip: null } : { clip: <path d={toPath(sector(c[0], c[1], r * 1.02, Math.min(a - pad, z), Math.max(a - pad, z)))} /> }; }
    if (kind === "flood") { const c = p ?? s.mid; return { clip: <circle cx={c[0]} cy={c[1]} r={farthest(s, c) * k} /> }; }
    if (kind === "rise" || kind === "wipe") {
      // a straight front; for wipe along the longer side of the part, for rise upwards, or the angle in `from`
      const a = from ?? (kind === "rise" ? -90 : p ? angleOf(p, s.mid) : longest(s)), u = polar(0, 0, 1, a), all = s.polys.flatMap((q) => q[0]!).map(([x, y]) => x * u[0] + y * u[1]), lo = Math.min(...all), hi = Math.max(...all), L = farthest(s, s.mid) * 2, e = lo + (hi - lo) * k, q = (o: number, w: number): string => `${(u[0] * o - u[1] * w).toFixed(2)} ${(u[1] * o + u[0] * w).toFixed(2)}`, mid = s.mid[0] * -u[1] + s.mid[1] * u[0];
      return { clip: <path d={`M${q(lo - 2, mid - L)}L${q(e, mid - L)}L${q(e, mid + L)}L${q(lo - 2, mid + L)}Z`} /> };
    }
    return { scale: [p ?? s.mid, k] };
  };
  const a = part(how, t), z = leaving ? part(leaving, 1 - gone) : {}; void b;
  const wrap = (q: { clip?: ReactNode; scale?: [P, number] }, n: string, inner: ReactNode) => q.clip !== undefined ? <><clipPath id={id + n}>{q.clip}</clipPath><g clipPath={`url(#${id + n})`}>{inner}</g></> : q.scale ? <g transform={`translate(${q.scale[0][0]} ${q.scale[0][1]}) scale(${Math.max(0, q.scale[1]).toFixed(4)}) translate(${-q.scale[0][0]} ${-q.scale[0][1]})`}>{inner}</g> : inner;
  return <>{wrap(z, "z", wrap(a, "a", body))}</>;
};
const longest = (s: Shape) => { const r = s.polys[0]![0]!; let best = 0, a = 0; r.forEach((p, i) => { const q = r[(i + 1) % r.length]!, l = dist(p, q); if (l > best) { best = l; a = angleOf(p, q); } }); return a; };

const Guide: FC<{ film: Film; s: Seen; f: number }> = ({ film, s: { i, t, gone, v, m }, f }) => {
  const k = sizeOf(m), w = (i.weight ?? film.look.hair ?? 3) / k, stroke = toneOf(film.look, i.tone, "line"), kind = kindOf(i);
  const line = (a: P, b: P, key?: string, c = stroke) => <line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} />;
  if (kind === "line") { const [a, b] = lineAt(i, live(i.line!, v, f), t, gone, f); return dist(a, b) < 0.1 ? null : line(a, b); }
  if (kind === "circle" || kind === "arc") {
    const [x, y, r, from, to] = roundOf(i, v, f), [a, b] = arcAt(i, from, to, t, gone), e = polar(x, y, r, b), hold = clamp((f - (i.at ?? 0) - (i.len ?? 16)) / 8), c = 9 / k;
    return <>{Math.abs(b - a) >= 359.95 ? <circle cx={x} cy={y} r={r} fill="none" stroke={stroke} strokeWidth={w} /> : Math.abs(b - a) > 0.05 ? <path d={many(arcPoints(x, y, r, a, b))} fill="none" stroke={stroke} strokeWidth={w} /> : null}
      {i.compass && gone === 0 ? <>{hold < 1 ? line([mix(x, e[0], hold * hold), mix(y, e[1], hold * hold)], e) : null}{i.compass === "swing" && hold >= 1 ? null : <>{line([x - c, y], [x + c, y], "c1")}{line([x, y - c], [x, y + c], "c2")}</>}</> : null}</>;
  }
  if (kind === "path") return <path d={dOf(live(i.path!, v, f))} fill="none" stroke={stroke} strokeWidth={w} pathLength={1} strokeDasharray={t >= 1 && gone === 0 ? undefined : `${Math.max(0, t - gone)} 1.01`} strokeDashoffset={-gone} />;
  if (kind === "point") { const [x, y] = live(i.point!, v, f); return <circle cx={x} cy={y} r={((i.size ?? 9) / k) * t * (1 - gone)} fill={stroke} />; }
  const [p, q] = live(i.measure!, v, f), a0 = angleOf(p, q), off = i.off ?? 0, n = polar(0, 0, off, a0 - 90), a: P = [p[0] + n[0], p[1] + n[1]], b: P = [q[0] + n[0], q[1] + n[1]], mid: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], g = t * (1 - gone), at = (e: P): P => [mix(mid[0], e[0], g), mix(mid[1], e[1], g)], tick = polar(0, 0, 15 / k, a0 - 90);
  return <>{line(at(a), at(b))}{[at(a), at(b)].map((e, j) => line([e[0] - tick[0], e[1] - tick[1]], [e[0] + tick[0], e[1] + tick[1]], `t${j}`))}</>;
};
/** The word at a measure is a text of its own, so that the check sees it. */
export const spread = (film: Film): Film => film.items.some((i) => i.measure && i.label) ? { ...film, items: film.items.flatMap((i): Item[] => { if (!i.measure || !i.label) return [i]; const v0 = live(i.measure, Object.fromEntries(Object.entries(film.vars ?? {}).map(([k, l]) => [k, l[l.length - 1]!.v])), 0), a = angleOf(...v0), size = i.size ?? 52, flat = Math.abs(Math.sin((a * Math.PI) / 180)) < 0.5, n = polar(0, 0, (i.off ?? 0) + (flat ? size * 0.34 : 24), a - 90), m: P = [(v0[0][0] + v0[1][0]) / 2 + n[0], (v0[0][1] + v0[1][1]) / 2 + n[1]]; return [{ ...i, label: undefined }, { id: `${i.id}.label`, say: i.label, x: m[0], y: m[1] + (flat ? 0 : size * 0.3), align: flat ? "c" : n[0] > 0 ? "l" : "r", size, at: (i.at ?? 0) + 4, tone: "ink", how: "rise", with: i.with, set: i.set, out: i.out && { at: i.out.at, len: i.out.len } }]; }) } : film;
const spreads = new WeakMap<Film, Film>();
export const ready = (film: Film) => { let s = spreads.get(film); if (!s) spreads.set(film, (s = spread(film))); return s; };

export const groundAt = (film: Film, f: number) => (film.grounds ?? []).reduce((c, g) => (f < g.at ? c : tint(c, g.v, soft(f + 1, g.at, g.len ?? 8))), film.look.ground);
/** Draws the whole film. Children lie above it. */
export const GuideFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film: raw, f, children }) => {
  const film = ready(raw), uid = useId().replace(/[^\w-]/g, ""); void cameraAt;
  return <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ display: "block", background: groundAt(film, f) }}>
    {seenAt(film, f).map((s) => <g key={s.i.id} transform={css(s.m)}>{s.i.solid ? <Solid film={film} s={s} f={f} uid={uid} /> : s.i.say !== undefined ? <Say film={film} s={s} f={f} uid={uid} /> : <Guide film={film} s={s} f={f} />}</g>)}
    {children}
  </svg>;
};
