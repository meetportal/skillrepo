import { registerRoot } from "remotion";
import { single } from "../single";
import { CoopMode } from ".";
import { DURATION } from "./timing";

registerRoot(single("CoopMode", CoopMode as never, DURATION));
