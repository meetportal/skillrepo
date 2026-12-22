import { AbsoluteFill, useCurrentFrame } from "remotion";
import { PixelScreen } from "../kits/pixel-quest-pro";
import { Grain, Vignette } from "../kits/premium";
import { drawFrame } from "./scenes";

export const ReachInbox: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0D0920", overflow: "hidden" }}>
      <PixelScreen f={f} draw={drawFrame} />
      <Vignette strength={0.26} color="8,5,26" />
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};
