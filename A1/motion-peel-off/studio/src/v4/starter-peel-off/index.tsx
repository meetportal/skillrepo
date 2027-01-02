import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { PeelFilm } from "../kits/peel-off";
import { film } from "./film";

export const StarterPeelOff: FC = () => <PeelFilm film={film} f={useCurrentFrame()} />;
