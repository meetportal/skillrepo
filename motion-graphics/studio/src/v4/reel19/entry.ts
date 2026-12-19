import { registerRoot } from "remotion";
import { single } from "../single";
import { RetroDesktop } from ".";
import { DURATION } from "./timing";

registerRoot(single("RetroDesktop", RetroDesktop as never, DURATION));
