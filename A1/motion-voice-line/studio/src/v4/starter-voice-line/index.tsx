import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Scene } from "../kits/voice-line";
import { film } from "./film";

export const StarterVoiceLine: FC = () => <Scene film={film} f={useCurrentFrame()} />;
