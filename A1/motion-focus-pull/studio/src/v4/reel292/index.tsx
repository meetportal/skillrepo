import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { FocusFilm } from "../kits/focus-pull";
import { film } from "./film";

export const FocusPullEnglish: FC = () => <FocusFilm film={film} f={useCurrentFrame()} />;
