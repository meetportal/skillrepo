import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { CloseFilm } from "../kits/close-type";
import { film } from "./film";

export const CloseTypeStarter: FC = () => <CloseFilm film={film} f={useCurrentFrame()} />;
