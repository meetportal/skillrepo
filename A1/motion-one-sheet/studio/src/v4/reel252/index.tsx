import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Scene, Sheet, Solved } from "../kits/one-sheet";
import { T, film } from "./film";

const HOLES = Array.from({ length: 28 }, (_, i) => (760 / 28) * (i + 0.5));

const holes = (s: Solved) => HOLES.map((x) => { const [cx, cy] = s.view([x, 340, 0]); return <circle key={x} cx={cx} cy={cy} r={7.3 * s.pose.s} fill={film.look.ground} />; });

export const PleaseReviewThisCard: FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene film={film} f={f}>
      <Sheet film={film} f={f}>{(s) => (s.t[4]! < 0.05 ? holes(s) : null)}</Sheet>
      {/* the ground is seen through the half holes, not the paper folded away behind them */}
      <Sheet film={film} f={f} name="low">{(s) => (f < T.over ? holes(s) : null)}</Sheet>
      <Sheet film={film} f={f} name="strip" />
    </Scene>
  );
};
