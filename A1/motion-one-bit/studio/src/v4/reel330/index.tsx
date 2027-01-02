import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { OneBitFilm } from "../kits/one-bit";
import { film } from "./film";

export const OneBitEnglish: FC = () => <OneBitFilm film={film} f={useCurrentFrame()} />;
