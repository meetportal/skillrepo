import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { LineFilm } from "../kits/line-fields";
import { film } from "./film";

export const StarterLineFields: FC = () => <LineFilm film={film} f={useCurrentFrame()} />;
