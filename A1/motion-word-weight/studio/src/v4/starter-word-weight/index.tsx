import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Motion, Scene, Texts, World } from "../kits/word-weight";
import { film } from "./film";
import data from "./motion.json";

const motion = data as unknown as Motion;

export const StarterWordWeight: FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene film={film} motion={motion} f={f}>
      <World film={film} motion={motion} f={f} />
      <Texts film={film} f={f} motion={motion} />
    </Scene>
  );
};
