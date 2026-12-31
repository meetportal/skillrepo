import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Everything, Scene, Stop } from "../kits/voice-line";
import { film, OH, T } from "./film";

export const LateNight: FC = () => {
  const f = useCurrentFrame();
  return <Scene film={film} f={f}><Everything film={film} f={f} /><Stop film={film} f={f} of={OH} at={T.drop - 8} len={8} /></Scene>;
};
