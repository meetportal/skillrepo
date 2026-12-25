import { registerRoot } from "remotion";
import { single } from "../single";
import { Circuits } from ".";
import { DURATION } from "./timing";

registerRoot(single("Circuits", Circuits as never, DURATION));
