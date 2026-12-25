import { registerRoot } from "remotion";
import { single } from "../single";
import { Pause } from ".";
import { DURATION } from "./timing";

registerRoot(single("Pause", Pause as never, DURATION));
