import type { FC } from "react";
import { useCurrentFrame } from "remotion";
import { SignFilm } from "../kits/plain-signs";
import { film } from "./film";

export const PlainSignsStarter: FC = () => <SignFilm film={film} f={useCurrentFrame()} />;
