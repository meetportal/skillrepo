import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { StaysFilm } from "../kits/what-stays";
import { film } from "./film";

export const WhatStaysStarter: FC = () => <StaysFilm film={film} f={useCurrentFrame()} />;
