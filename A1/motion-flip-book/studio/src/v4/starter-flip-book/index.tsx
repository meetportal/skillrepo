import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { BookFilm } from "../kits/flip-book";
import { film } from "./film";

export const StarterFlipBook: FC = () => <BookFilm film={film} f={useCurrentFrame()} />;
