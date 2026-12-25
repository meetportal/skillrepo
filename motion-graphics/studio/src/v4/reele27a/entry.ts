import { registerRoot } from "remotion";
import { single } from "../single";
import { Speedrun } from ".";
import { DURATION } from "./timing";

registerRoot(single("Speedrun", Speedrun as never, DURATION));
