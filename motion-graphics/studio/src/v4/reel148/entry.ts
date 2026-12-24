import { registerRoot } from "remotion";
import { single } from "../single";
import { ClawGrab } from ".";
import { DURATION } from "./timing";

registerRoot(single("ClawGrab", ClawGrab as never, DURATION));
