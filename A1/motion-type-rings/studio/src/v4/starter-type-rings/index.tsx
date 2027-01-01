import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Scene } from "../kits/type-rings";
import { film } from "./film";

export const StarterTypeRings: FC = () => <Scene film={film} f={useCurrentFrame()} />;
