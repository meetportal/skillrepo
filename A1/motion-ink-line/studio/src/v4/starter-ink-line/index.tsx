import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { InkFilm } from "../kits/ink-line";
import { film } from "./film";

export const StarterInkLine: FC = () => <InkFilm film={film} f={useCurrentFrame()} />;
