import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { OrbFilm } from "../kits/soft-orb";
import { film } from "./film";

export const StarterSoftOrb: FC = () => <OrbFilm f={useCurrentFrame()} film={film} />;
