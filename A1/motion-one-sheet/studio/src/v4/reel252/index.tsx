import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Scene, Sheet, tap } from "../kits/one-sheet";
import { T, film } from "./film";

export const PleaseReviewThisCard: FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene film={film} f={f}>
      <Sheet film={film} f={f} />
      <Sheet film={film} f={f} name="low" pose={f > T.end - 40 ? { lift: tap(f, T.end - 24, 34) } : undefined} />
      <Sheet film={film} f={f} name="strip" />
    </Scene>
  );
};
