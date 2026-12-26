import { registerRoot } from "remotion";
import { single } from "../single";
import { MorningGlance } from ".";
import { DURATION } from "./timing";

registerRoot(single("MorningGlance", MorningGlance as never, DURATION));
