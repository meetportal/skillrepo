import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Scene, Sheet } from "../kits/one-sheet";
import { T, film } from "./film";

const HOLES = Array.from({ length: 28 }, (_, i) => (760 / 28) * (i + 0.5));

export const PleaseReviewThisCard: FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene film={film} f={f}>
      <Sheet film={film} f={f} />
      {/* the ground is seen through the half holes, not the paper folded away behind them */}
      <Sheet film={film} f={f} name="low">{(s) => (f < T.over ? HOLES.map((x) => { const [cx, cy] = s.view([x, 340, 0]); return <circle key={x} cx={cx} cy={cy} r={7 * s.pose.s} fill={film.look.ground} />; }) : null)}</Sheet>
      <Sheet film={film} f={f} name="strip" />
    </Scene>
  );
};
