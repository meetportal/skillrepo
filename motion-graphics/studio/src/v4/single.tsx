import type { ComponentType } from "react";
import { Composition, continueRender, delayRender } from "remotion";
import { fontsReady } from "../lib/fonts";
import { FPS, H, W } from "../lib/brand";

export const single = (id: string, component: ComponentType<Record<string, unknown>>, durationInFrames: number) => {
  const handle = delayRender("fonts");
  fontsReady.then(() => continueRender(handle));
  return () => <Composition id={id} component={component} durationInFrames={durationInFrames} fps={FPS} width={W} height={H} />;
};
