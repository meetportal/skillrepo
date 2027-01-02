import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Tiles } from "../kits/turning-tiles";
import { film } from "./film";

export const StarterTurningTiles: FC = () => <Tiles film={film} f={useCurrentFrame()} />;
