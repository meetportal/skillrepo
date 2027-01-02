import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { WaterFilm } from "..";
import { film } from "./film";

export const WaterLineGallery: FC = () => <WaterFilm film={film} f={useCurrentFrame()} />;
