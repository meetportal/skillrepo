import { registerRoot } from "remotion";
import { single } from "../single";
import { VitalSigns } from ".";
import { DURATION } from "./timing";

registerRoot(single("VitalSigns", VitalSigns as never, DURATION));
