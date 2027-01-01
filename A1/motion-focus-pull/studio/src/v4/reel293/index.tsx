import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { FocusFilm } from "../kits/focus-pull";
import { film } from "./film";

export const RaatKeDoBaje: FC = () => <FocusFilm film={film} f={useCurrentFrame()} />;
