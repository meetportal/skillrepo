import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Windows } from "../kits/type-window";
import { film } from "./film";

export const SeaBath: React.FC<{ mask?: boolean }> = ({ mask }) => <AbsoluteFill><Windows film={film} f={useCurrentFrame()} mask={mask} /></AbsoluteFill>;
