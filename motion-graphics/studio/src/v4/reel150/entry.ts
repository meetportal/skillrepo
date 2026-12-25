import { registerRoot } from "remotion";
import { single } from "../single";
import { LockedIn } from ".";
import { DURATION } from "./timing";

registerRoot(single("LockedIn", LockedIn as never, DURATION));
