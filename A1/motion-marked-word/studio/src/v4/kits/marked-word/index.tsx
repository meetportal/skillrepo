import { FC, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { Film, now } from "./film";

export * from "./film";
export * from "./type";
export * from "./ease";
export { FACES } from "./faces";

/** Draws the whole film. Children lie on top of it. */
export const MarkedFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const s = now(film, f), [x, y] = s.v, z = s.zoom, marked = new Set(s.bands.flatMap((b) => b.on.split("+")));
  const levels = new Map<number, ReactNode[]>();
  const put = (blur: number, node: ReactNode) => { const k = Math.round(blur * z / 0.8) * 0.8; levels.set(k, [...(levels.get(k) ?? []), node]); };
  // letters are blurred by their own distance, so that a long line goes soft towards both ends
  const look = film.look, soft = s.live.map((l) => l.blur);
  s.live.forEach((l, i) => {
    const ink = l.p.name && marked.has(l.p.name) && look.onMark ? look.onMark : l.p.ink ?? s.ink, k = l.p.k * l.s;
    l.p.glyphs.slice(0, l.shown).forEach((g, j) => {
      const gx = l.x + g.x * l.s; if (Math.abs((gx + g.w / 2) * z + x - 540) > 620 + g.w * z || l.y * z + y < -260 || (l.y - l.p.asc) * z + y > 2000) return;
      put(soft[i]!, <path key={`${i}.${j}`} d={g.d} transform={`translate(${gx.toFixed(2)} ${l.y.toFixed(2)}) scale(${k.toFixed(5)})`} fill={ink} opacity={l.o < 1 ? l.o : undefined} />);
    });
  });
  s.shapes.forEach((r, i) => { const X = (r.x + r.dx) * s.push, Y = (r.y + r.dy) * s.push, w = r.w * s.push, c = r.ink ?? s.ink; put(r.blur, r.ring ? <rect key={`s${i}`} x={X} y={Y} width={w} height={r.h} fill="none" stroke={c} strokeWidth={3} opacity={r.o} /> : <rect key={`s${i}`} x={X} y={Y} width={w} height={r.h} rx={r.ring === false ? r.h / 2 : 0} fill={c} opacity={r.o} />); });
  return <AbsoluteFill style={{ background: s.paper }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <defs>{[...levels.keys()].filter((k) => k > 0).map((k) => <filter key={k} id={`b${Math.round(k * 10)}`} filterUnits="userSpaceOnUse" x={-60} y={-60} width={1200} height={2040} colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={k} /></filter>)}</defs>
      {[...levels.entries()].filter(([k]) => k > 0).sort((a, b) => b[0] - a[0]).map(([k, n]) => <g key={k} filter={`url(#b${Math.round(k * 10)})`}><g transform={`translate(${x} ${y}) scale(${z})`}>{n}</g></g>)}
      <g transform={`translate(${x} ${y}) scale(${z})`}>{s.bands.map((b, i) => <path key={i} d={b.d} fill={b.ink} />)}{levels.get(0)}</g>
    </svg>
    {children}
  </AbsoluteFill>;
};
