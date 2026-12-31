import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Parts, Scene, eyeOf, toScreen } from "../kits/type-rings";
import { END, OLDIE, R, T, film } from "./film";

/** The name, uncovered by the wheel that rolls over it and stays as its last letter. */
const Name: FC<{ f: number }> = ({ f }) => {
  if (f < T.go) return null;
  const x = toScreen(eyeOf(film, f), [0, 0])[0];
  return (
    <g fill={film.look.ink}>
      <clipPath id="passed"><rect x={0} y={0} width={x} height={1920} /></clipPath>
      <g clipPath="url(#passed)">{END.line.glyphs.slice(0, -1).map((g) => <path key={g.i} d={g.d} transform={`translate(${(END.x0 + g.x).toFixed(2)} ${END.base})`} />)}</g>
    </g>
  );
};

/** Still rolling, off to the side. */
const Old: FC<{ f: number }> = ({ f }) => {
  const r = 330, d = (f - T.stop) * 5.2;
  return f < T.stop ? null : <g transform={`translate(${(1080 + r - d).toFixed(2)} ${1920 - r}) rotate(${((-d / r) * 57.2958).toFixed(3)}) scale(${r / R})`}><Parts film={OLDIE} f={0} /></g>;
};

export const KismatPeNahi: FC = () => {
  const f = useCurrentFrame();
  return <Scene film={film} f={f} under={<rect x={-60000} y={R} width={120000} height={60000} fill={(film.look as { floor?: string }).floor} />} over={<><Name f={f} /><Old f={f} /></>} />;
};
