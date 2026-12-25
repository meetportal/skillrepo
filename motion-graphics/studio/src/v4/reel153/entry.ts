import { registerRoot } from "remotion";
import { single } from "../single";
import { LateNightInbox } from ".";
import { DURATION } from "./timing";

registerRoot(single("LateNightInbox", LateNightInbox as never, DURATION));
