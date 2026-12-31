import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Scene, eyeOf, toScreen } from "../kits/type-rings";
import { END, R, T, film } from "./film";

/** The name, uncovered by the wheel that rolls over it and stays as its last letter. */
const Name: FC<{ f: number }> = ({ f }) => {
  if (f < T.go) return null;
  const x = f < T.stop ? toScreen(eyeOf(film, f), [0, 0])[0] - END.rO * 0.85 : 1080;
  return (
    <g fill={film.look.ink}>
      <clipPath id="passed"><rect x={0} y={0} width={x} height={1920} /></clipPath>
      <g clipPath="url(#passed)">{END.line.glyphs.slice(0, -1).map((g) => <path key={g.i} d={g.d} transform={`translate(${(END.x0 + g.x).toFixed(2)} ${END.base})`} />)}</g>
    </g>
  );
};

export const KismatPeNahi: FC = () => {
  const f = useCurrentFrame(), e = eyeOf(film, f);
  const floor = f < T.stop ? R : (END.base - e.b[1]) / e.zoom;   // stays where it is when the wheel hops
  return <Scene film={film} f={f} under={<rect x={-60000} y={floor} width={120000} height={60000} fill={(film.look as { floor?: string }).floor} />} over={<Name f={f} />} />;
};
