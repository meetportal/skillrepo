import { registerRoot } from "remotion";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { single } from "../../single";
import { FACES } from "./faces";
import { FaceName, setPage } from "./type";

/** Every face at the same x height, its name and its characters. Frame 0 and 1: two sheets. Rows: 20 a sheet. */
const Sheet = () => {
  const all = Object.keys(FACES) as FaceName[], f = useCurrentFrame(), rows = all.slice(f * 20, f * 20 + 20);
  return <AbsoluteFill style={{ background: "#F4F2EC" }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>{rows.map((n, i) => {
    const s = setPage({ text: `[${n.replace("-", "~")}]: quite guilty & late, he said`, face: n, width: 3000 }, { face: n }, 27), a = s.pieces[0]!;
    return <g key={n} transform={`translate(${40 - a.x0} ${80 + i * 94})`}>{s.pieces.flatMap((p, k) => p.glyphs.map((g, j) => <path key={`${k}.${j}`} d={g.d} transform={`translate(${p.x + g.x} ${p.y}) scale(${p.k})`} fill={p.name ? "#B0300E" : "#1D2B3A"} />))}</g>;
  })}</svg></AbsoluteFill>;
};
registerRoot(single("MarkedWordFaces", Sheet as never, 2));
