import { registerRoot } from "remotion";
import { single } from "../single";
import { Steady } from ".";
import { DURATION } from "./timing";

registerRoot(single("Steady", Steady as never, DURATION));
