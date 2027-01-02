import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { WaterFilm } from "../kits/water-line";
import { film } from "./film";

export const WaterLineNeverPast: FC = () => <WaterFilm film={film} f={useCurrentFrame()} />;
