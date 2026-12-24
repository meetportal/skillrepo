import { registerRoot } from "remotion";
import { single } from "../single";
import { CloseRings } from ".";
import { DURATION } from "./timing";

registerRoot(single("CloseRings", CloseRings as never, DURATION));
