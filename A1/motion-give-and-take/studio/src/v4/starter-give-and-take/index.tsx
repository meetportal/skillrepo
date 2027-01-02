import { useCurrentFrame } from "remotion";
import { Row } from "../kits/give-and-take";
import { film } from "./film";

export const StarterGiveAndTake: React.FC = () => <Row film={film} f={useCurrentFrame()} />;
