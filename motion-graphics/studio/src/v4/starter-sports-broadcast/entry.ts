import { registerRoot } from "remotion";
import { single } from "../single";
import { SportsBroadcast } from ".";
import { DURATION } from "./timing";

registerRoot(single("SportsBroadcast", SportsBroadcast as never, DURATION));
