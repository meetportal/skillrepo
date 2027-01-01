import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Room } from "../kits/soft-light";
import { film } from "./film";

export const StarterSoftLight: FC = () => <Room f={useCurrentFrame()} film={film} />;
