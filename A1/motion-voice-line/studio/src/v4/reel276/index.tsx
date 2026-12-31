import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Scene } from "../kits/voice-line";
import { film } from "./film";

export const LateNight: FC = () => <Scene film={film} f={useCurrentFrame()} />;
