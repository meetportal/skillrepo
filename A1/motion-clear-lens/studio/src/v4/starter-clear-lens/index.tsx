import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { LensFilm } from "../kits/clear-lens";
import { film } from "./film";

export const StarterClearLens: FC = () => <LensFilm film={film} f={useCurrentFrame()} />;
