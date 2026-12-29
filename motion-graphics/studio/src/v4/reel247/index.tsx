import { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { fall, glide, Hang, Posters, swing, Wall } from "../kits/shape-posters";
import { film, T } from "./film";

/** three across, two down: the words stand in two lines inside the safe area */
const W = 312, H = (W * 16) / 9, GAP = 20, LEFT = (1080 - 3 * W - 2 * GAP) / 2, TOP = 196;
const REST = [T.send - 1, T.cold - 1, T.mail - 1, T.from - 1, T.home - 1, T.wall - 1];
const slot = (n: number) => ({ x: LEFT + (n % 3) * (W + GAP), y: TOP + Math.floor(n / 3) * (H + GAP), w: W });
/** one nail gives, the sheet hangs from the other, thinks about it, and goes */
const never = (f: number) => {
  const t = f - T.fall;
  if (t <= 0) return {};
  const sway = 28 * (1 - Math.exp(-t / 11) * Math.cos(t / 4.2)), drop = fall(f, T.fall + 32, 20) * 2300;
  return { turn: sway + fall(f, T.fall + 32, 20) * 14, drop };
};
export const Film: FC<{ f: number }> = ({ f }) => {
  if (f < T.wall || f >= T.into + 26) return <Posters film={film} f={f} />;
  const near = f < T.into ? 1 - glide(f, T.wall, 26) : glide(f, T.into, 26);
  const n = never(f), hangs: Hang[] = REST.map((show, i) => ({ show, ...slot(i) }));
  hangs[0] = { ...hangs[0]!, y: hangs[0]!.y + (n.drop ?? 0), turn: n.turn, pin: [0.06, 0.03] };
  const home = { ...hangs[5]!, y: hangs[5]!.y + swing(f, T.slide, 24) * (H + 110) };
  // the answer was hanging behind it all the time
  const all = [...hangs.slice(1, 5), { show: T.into - 70, ...slot(5) }, home, hangs[0]!];
  return <Wall film={film} hangs={all} into={f < T.into ? 5 : 4} near={near} fill="white" />;
};
export const ShapePostersB: FC = () => <AbsoluteFill><Film f={useCurrentFrame()} /></AbsoluteFill>;
