import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { TilesFilm } from "../kits/letter-tiles";
import { film } from "./film";

export const LetterTiles287: FC = () => <TilesFilm film={film} f={useCurrentFrame()} />;
