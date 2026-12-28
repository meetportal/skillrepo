import { registerRoot } from "remotion";
import { single } from "../single";
import { GradientFlow } from ".";
import { DURATION } from "./timing";

registerRoot(single("GradientFlow", GradientFlow as never, DURATION));
