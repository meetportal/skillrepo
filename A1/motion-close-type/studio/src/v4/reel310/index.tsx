import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { CloseFilm } from "../kits/close-type";
import { film } from "./film";

export const CloseType310: FC = () => <CloseFilm film={film} f={useCurrentFrame()} />;
