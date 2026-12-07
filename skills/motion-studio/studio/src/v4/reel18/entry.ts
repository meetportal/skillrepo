import { registerRoot } from "remotion";
import { single } from "../single";
import { BrickPhone } from ".";
import { DURATION } from "./timing";

registerRoot(single("BrickPhone", BrickPhone as never, DURATION));
