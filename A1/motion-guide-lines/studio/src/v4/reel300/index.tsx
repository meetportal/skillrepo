import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { GuideFilm } from "../kits/guide-lines";
import { film } from "./film";

export const GuideLines300: FC = () => <GuideFilm film={film} f={useCurrentFrame()} />;
