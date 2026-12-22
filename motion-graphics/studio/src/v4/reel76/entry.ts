import { registerRoot } from "remotion";
import { single } from "../single";
import { MythBuzzer } from ".";
import { DURATION } from "./timing";

registerRoot(single("MythBuzzer", MythBuzzer as never, DURATION));
