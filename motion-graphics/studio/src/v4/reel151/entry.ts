import { registerRoot } from "remotion";
import { single } from "../single";
import { AllIn } from ".";
import { DURATION } from "./timing";

registerRoot(single("AllIn", AllIn as never, DURATION));
