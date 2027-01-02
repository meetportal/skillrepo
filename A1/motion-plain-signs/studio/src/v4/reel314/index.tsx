import type { FC } from "react";
import { useCurrentFrame } from "remotion";
import { SignFilm } from "../kits/plain-signs";
import { film } from "./film";

export const PlainSigns314: FC = () => <SignFilm film={film} f={useCurrentFrame()} />;
