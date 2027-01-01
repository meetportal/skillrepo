import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { SliceFilm } from "../kits/clean-slice";
import { film } from "./film";

export const CleanSlice284: FC = () => <SliceFilm film={film} f={useCurrentFrame()} />;
