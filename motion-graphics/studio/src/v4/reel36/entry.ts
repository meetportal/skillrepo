import { registerRoot } from "remotion";
import { single } from "../single";
import { LockScreen } from ".";
import { DURATION } from "./timing";

registerRoot(single("LockScreen", LockScreen as never, DURATION));
