import { registerRoot } from "remotion";
import { single } from "../single";
import { TimeFreeze } from ".";
import { DURATION } from "./timing";

registerRoot(single("TimeFreeze", TimeFreeze as never, DURATION));
