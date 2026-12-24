import { registerRoot } from "remotion";
import { single } from "../single";
import { RoundTwo } from ".";
import { DURATION } from "./timing";

registerRoot(single("RoundTwo", RoundTwo as never, DURATION));
