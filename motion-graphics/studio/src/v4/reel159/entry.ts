import { registerRoot } from "remotion";
import { single } from "../single";
import { SameMonday } from ".";
import { DURATION } from "./timing";

registerRoot(single("SameMonday", SameMonday as never, DURATION));
