import { FC, ReactNode, useId, useMemo } from "react";
import { Film, picture } from "./film";

export * from "./film";
export * from "./ease";
export { addFace, capOf, faceNames } from "./type";

/** Draws the whole film at frame f. What you give as children lies above the roll, in a 1080 x 1920 svg. */
export const CreditFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const P = useMemo(() => picture(film, f), [film, f]), [top, low] = film.look.fade ?? [210, 250];
  const stops = (from: number, to: number) => Array.from({ length: 9 }, (_, i) => { const t = i / 8, e = t * t * (3 - 2 * t); return <stop key={`${from}${i}`} offset={(from + (to - from) * t) / 1920} stopColor="#fff" stopOpacity={from < to ? (from < 960 ? e : 1 - e) : e} />; });
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  let n = 0;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0, background: film.look.ground }}>
      <defs>
        <linearGradient id={`${uid}f`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={1920}>{stops(0, top)}{stops(1920 - low, 1920)}</linearGradient>
        <mask id={`${uid}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920} style={{ maskType: "alpha" }}><rect width={1080} height={1920} fill={`url(#${uid}f)`} /></mask>
      </defs>
      {P.grounds.map(([c, y], i) => <rect key={i} x={0} width={1080} y={y} height={Math.max(0, 1930 - Math.min(y, 1930))} fill={c} />)}
      {P.rolls.map(({ set, drawn }, r) => {
        const draw = (free: boolean) => drawn.filter((d) => d.on && (!!d.item.line.free || set.roll.fade === false) === free).map((d) => {
          const id = `${uid}c${r}-${n++}`, blur = Math.abs(d.v) > 16 ? Math.abs(d.v) * 0.2 : 0;
          const body = (
            <g filter={blur ? `url(#${id}b)` : undefined}>
              {d.signs.length > 0 && (
                <g transform={`translate(${d.x} ${d.y}) rotate(${d.rot} ${d.w / 2} 0) scale(${d.s} ${d.s * d.sy})`} fill={d.color}>
                  {d.signs.map((g, i) => g.d && <path key={i} d={g.d} fill={g.fill} transform={`translate(${g.x} ${g.y})${g.rot ? ` rotate(${g.rot})` : ""}`} />)}
                </g>
              )}
              {d.rules.map(([x, y, w, h, c], i) => <rect key={i} x={x} y={y} width={w} height={h} fill={c} transform={d.rot ? `rotate(${d.rot} ${d.x + d.w / 2} ${d.y})` : undefined} />)}
            </g>
          );
          return (
            <g key={`${r}${d.key}`}>
              {blur > 0 && <filter id={`${id}b`} x="-5%" y="-80%" width="110%" height="260%"><feGaussianBlur stdDeviation={`0 ${blur}`} /></filter>}
              {d.clip ? <><clipPath id={id}><rect x={d.clip[0]} y={d.clip[1]} width={d.clip[2] - d.clip[0]} height={d.clip[3] - d.clip[1]} /></clipPath><g clipPath={`url(#${id})`}>{body}</g></> : body}
            </g>
          );
        });
        return <g key={r}><g mask={`url(#${uid}m)`}>{draw(false)}</g>{draw(true)}</g>;
      })}
      {children}
    </svg>
  );
};
