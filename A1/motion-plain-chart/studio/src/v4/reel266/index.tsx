import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Chart } from "../kits/plain-chart";
import { film } from "./film";

export const SlowChart: FC = () => <Chart film={film} f={useCurrentFrame()} />;
