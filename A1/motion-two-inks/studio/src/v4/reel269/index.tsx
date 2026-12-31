import { useCurrentFrame } from "remotion";
import { Print } from "../kits/two-inks";
import { film } from "./film";

export const TwoInksB: React.FC = () => <Print film={film} f={useCurrentFrame()} />;
