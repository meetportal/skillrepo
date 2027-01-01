import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { EchoFilm } from "../kits/echo-type";
import { film } from "./film";

export const StarterEchoType: FC = () => <EchoFilm film={film} f={useCurrentFrame()} />;
