import type { ComponentType } from "react";
import { Composition } from "remotion";
import { H, W } from "./word-objects";

/** All type is outlines, so no font has to load. */
export const filmRoot = (component: ComponentType, cards: { beats: number }[]) =>
  () => <Composition id="WordObjects" component={component} durationInFrames={cards.reduce((n, c) => n + Math.round(c.beats * 15), 0)} fps={30} width={W} height={H} />;
