import { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { fall, glide, Hang, Posters, soft, swing, Wall } from "../kits/shape-posters";
import { film, T } from "./film";

/** three across, two down: the words stand in two lines inside the safe area */
const W = 312, H = (W * 16) / 9, GAP = 20, LEFT = (1080 - 3 * W - 2 * GAP) / 2, TOP = 296, UP = 100;
const REST = [T.send - 1, T.cold - 1, T.mail - 1, T.from - 1, T.home - 1, T.wall - 1];
const slot = (n: number) => ({ x: LEFT + (n % 3) * (W + GAP), y: TOP + Math.floor(n / 3) * (H + GAP), w: W });
/** frames from the slip to the drop, and to the floor */
export const HANGS = 30, LANDS = 44;
/** one nail gives, the sheet hangs from the other, thinks about it, goes, and stays lying where nobody needs it */
const never = (f: number): Partial<Hang> => {
  const t = f - T.fall, home = slot(0);
  if (t <= 0) return {};
  const down = fall(f, T.fall + HANGS, LANDS - HANGS), tip = soft(f, T.fall + LANDS, 9);
  return { y: home.y + down * (1690 - home.y), turn: 28 * (1 - Math.exp(-t / 11) * Math.cos(t / 4.2)) - 19 * tip, x: home.x + 10 * down };
};
export const Film: FC<{ f: number }> = ({ f }) => {
  if (f < T.wall || f >= T.into + 24) return <Posters film={film} f={f} />;
  const near = Math.min(1, f < T.into ? 1.004 - 1.004 * glide(f, T.wall, 26) : 1.02 * glide(f, T.into, 25));
  const hangs: Hang[] = REST.map((show, i) => ({ show, ...slot(i) })), up = swing(f, T.slide, 26) * UP;
  hangs[0] = { ...hangs[0]!, ...never(f), pin: [0.06, 0.03] };
  const home = { ...hangs[5]!, y: hangs[5]!.y + swing(f, T.slide, 24) * (H + 90) };
  // the answer was hanging behind it all the time; the view goes down with home
  const all = [...hangs.slice(1, 5), { show: T.into - 60, ...slot(5) }, home, hangs[0]!].map((h) => ({ ...h, y: h.y - up }));
  return <Wall film={film} hangs={all} into={f < T.into ? 5 : 4} near={near} fill="white" />;
};
export const ShapePostersB: FC = () => <AbsoluteFill><Film f={useCurrentFrame()} /></AbsoluteFill>;
