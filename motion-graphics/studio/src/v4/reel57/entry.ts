import { registerRoot } from "remotion";
import { single } from "../single";
import { StainedGlass } from ".";
import { DURATION } from "./timing";

registerRoot(single("StainedGlass", StainedGlass as never, DURATION));
