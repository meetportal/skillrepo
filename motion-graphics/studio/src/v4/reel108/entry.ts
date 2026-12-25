import { registerRoot } from "remotion";
import { single } from "../single";
import { QuietPlease } from ".";
import { DURATION } from "./timing";

registerRoot(single("QuietPlease", QuietPlease as never, DURATION));
