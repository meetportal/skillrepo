import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { EdgeFilm } from "../kits/lit-edge";
import { film } from "./film";

export const StarterLitEdge: FC = () => <EdgeFilm film={film} f={useCurrentFrame()} />;
