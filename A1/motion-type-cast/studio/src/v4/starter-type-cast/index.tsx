import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { CastFilm } from "../kits/type-cast";
import { film } from "./film";

export const StarterTypeCast: FC = () => <CastFilm film={film} f={useCurrentFrame()} />;
