import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Stripes } from "../kits/stripes";
import { film } from "./film";

export const StarterStripes: FC = () => <Stripes film={film} f={useCurrentFrame()} />;
