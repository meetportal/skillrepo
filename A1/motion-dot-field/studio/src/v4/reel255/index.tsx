import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Stage } from "../kits/dot-field";
import { film } from "./film";

export const YatriDotField: FC = () => <Stage f={useCurrentFrame()} film={film} />;
