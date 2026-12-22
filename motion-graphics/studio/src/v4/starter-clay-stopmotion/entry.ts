import { registerRoot } from "remotion";
import { single } from "../single";
import { ClayStopmotion } from ".";
import { DURATION } from "./timing";

registerRoot(single("ClayStopmotion", ClayStopmotion as never, DURATION));
