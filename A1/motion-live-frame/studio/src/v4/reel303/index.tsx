import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { LiveFilm } from "../kits/live-frame";
import { film } from "./film";

export const LiveFrame303: FC = () => <LiveFilm film={film} f={useCurrentFrame()} />;
