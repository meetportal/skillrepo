import { useCurrentFrame } from "remotion";
import { Halves } from "../kits/two-halves";
import { film } from "./film";

export const TwoHalves298: React.FC = () => <Halves film={film} f={useCurrentFrame()} />;
