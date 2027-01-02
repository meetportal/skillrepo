import { FC, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { glide } from "./ease";
import { allAt, Film, view } from "./film";
import { N, Stroke } from "./morph";
export * from "./film"; export * from "./ease"; export * from "./shapes"; export * from "./letters"; export { between, matches, type Stroke } from "./morph";
const d = (s: Stroke) => { let p = `M${s.x[0]!.toFixed(2)} ${s.y[0]!.toFixed(2)}`; for (let i = 1; i <= N; i++) p += `L${s.x[i]!.toFixed(2)} ${s.y[i]!.toFixed(2)}`; return s.ring ? p + "Z" : p + "l0.01 0"; };
/** Draws the whole film. Children lie above it, in px of the frame. */
export const RelayFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const [x, y, z] = view(film, f);
  return <AbsoluteFill style={{ background: film.look.ground }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <g transform={`translate(540 960) scale(${z}) translate(${-x} ${-y})`}>
        {(film.grounds ?? []).map((g, i) => (f < g.at ? null : <circle key={i} cx={g.x} cy={g.y} r={Math.max(4, 2400 * glide(f, g.at, g.len ?? 18)) / z} fill={g.color} />))}
        {allAt(film, f).map(({ s }, i) => <path key={i} d={d(s)} fill="none" stroke={s.ink} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" />)}
      </g>
    </svg>{children}</AbsoluteFill>;
};
