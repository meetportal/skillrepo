import { FC, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { Film, groundAt, signs } from "./film";

/** The whole film: grounds and letters. Children lie above. */
export const CastFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const all = signs(film, f), clips = [...new Set(all.filter((s) => s.clip).map((s) => s.clip!.map((v) => v.toFixed(1)).join(" ")))];
  const bands = [...new Set(all.filter((s) => s.under).map((s) => s.under!.band.map((v) => v.toFixed(1)).join(" ")))];
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} shapeRendering="geometricPrecision">
        <defs>{clips.map((c, i) => { const [x, y, w, h] = c.split(" "); return <clipPath key={c} id={`row${i}`}><rect x={x} y={y} width={w} height={h} /></clipPath>; })}{bands.map((c, i) => { const [x, y, w, h] = c.split(" "); return <clipPath key={c} id={`band${i}`}><rect x={x} y={y} width={w} height={h} /></clipPath>; })}</defs>
        {groundAt(film, f).map((g, i) => <rect key={i} x={g.x} y={g.y} width={g.w} height={g.h} fill={g.colour} shapeRendering="crispEdges" />)}
        {all.map((s) => {
          const path = <path key={s.key} d={s.d} fill={s.fill} transform={`translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) rotate(${s.rot.toFixed(2)}) scale(${s.s.toFixed(5)})`} />;
          return s.clip ? <g key={s.key} clipPath={`url(#row${clips.indexOf(s.clip.map((v) => v.toFixed(1)).join(" "))})`}>{path}</g> : path;
        })}
        {all.filter((s) => s.under).map((s) => <g key={s.key + "u"} clipPath={`url(#band${bands.indexOf(s.under!.band.map((v) => v.toFixed(1)).join(" "))})`}><path d={s.d} fill={s.under!.fill} transform={`translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) rotate(${s.rot.toFixed(2)}) scale(${s.s.toFixed(5)})`} /></g>)}
      </svg>
      {children}
    </AbsoluteFill>
  );
};
export * from "./film";
export * from "./ease";
export type { FaceName } from "./faces";
