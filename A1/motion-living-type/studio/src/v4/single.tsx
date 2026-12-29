import type { ComponentType } from "react";
import { Composition } from "remotion";

export const single = (id: string, component: ComponentType<Record<string, unknown>>, durationInFrames: number) => () =>
  <Composition id={id} component={component} durationInFrames={durationInFrames} fps={30} width={1080} height={1920} />;
