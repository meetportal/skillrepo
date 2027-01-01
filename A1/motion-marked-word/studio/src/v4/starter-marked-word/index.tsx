import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { MarkedFilm } from "../kits/marked-word";
import { film } from "./film";

export const StarterMarkedWord: FC = () => <MarkedFilm film={film} f={useCurrentFrame()} />;
