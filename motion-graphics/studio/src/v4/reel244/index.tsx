import { FC } from "react";
import { Play } from "../kits/dot-and-line";
import { score } from "./score";

export const NoAnswer: FC = () => <Play score={score} />;
