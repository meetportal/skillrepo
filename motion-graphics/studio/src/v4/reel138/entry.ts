import { registerRoot } from "remotion";
import { single } from "../single";
import { OnePush } from ".";
import { DURATION } from "./timing";

registerRoot(single("OnePush", OnePush as never, DURATION));
