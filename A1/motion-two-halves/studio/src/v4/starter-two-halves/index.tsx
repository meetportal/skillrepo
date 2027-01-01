import { useCurrentFrame } from "remotion";
import { Halves } from "../kits/two-halves";
import { film } from "./film";

export const StarterTwoHalves: React.FC = () => <Halves film={film} f={useCurrentFrame()} />;
