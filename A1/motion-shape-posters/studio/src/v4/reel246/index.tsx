import { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Posters } from "../kits/shape-posters";
import { film } from "./film";

export const Reel: FC = () => <AbsoluteFill><Posters film={film} f={useCurrentFrame()} /></AbsoluteFill>;
