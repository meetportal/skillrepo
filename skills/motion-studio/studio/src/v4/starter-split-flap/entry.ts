import { registerRoot } from "remotion";
import { single } from "../single";
import { SplitFlap } from ".";
import { DURATION } from "./timing";

registerRoot(single("SplitFlap", SplitFlap as never, DURATION));
