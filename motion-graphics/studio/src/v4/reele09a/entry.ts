import { registerRoot } from "remotion";
import { single } from "../single";
import { LaunchMyth } from ".";
import { DURATION } from "./timing";

registerRoot(single("LaunchMyth", LaunchMyth as never, DURATION));
