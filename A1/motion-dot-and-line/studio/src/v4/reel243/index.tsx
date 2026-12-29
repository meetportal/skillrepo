import { FC } from "react";
import { Play } from "../kits/dot-and-line";
import { score } from "./score";

export const Road: FC = () => <Play score={score} />;
