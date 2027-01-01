import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Table } from "../kits/laid-out";
import { film } from "./film";

export const StarterLaidOut: FC = () => <Table film={film} f={useCurrentFrame()} />;
