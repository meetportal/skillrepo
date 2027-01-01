import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Tiles } from "../kits/turning-tiles";
import { film } from "./film";

export const TurningTiles290: FC = () => <Tiles film={film} f={useCurrentFrame()} />;
