import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { EdgeFilm } from "../kits/hidden-edge";
import { film } from "./film";

export const HiddenEdge316: FC = () => <EdgeFilm film={film} f={useCurrentFrame()} />;
