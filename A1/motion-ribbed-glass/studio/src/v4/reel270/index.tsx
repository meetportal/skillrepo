import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Glass } from "../kits/ribbed-glass";
import { film } from "./film";

export const RibbedGlass270: FC = () => <Glass f={useCurrentFrame()} film={film} />;
