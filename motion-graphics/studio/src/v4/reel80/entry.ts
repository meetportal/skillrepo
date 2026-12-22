import { registerRoot } from "remotion";
import { single } from "../single";
import { ReachInbox } from ".";
import { DURATION } from "./timing";

registerRoot(single("ReachInbox", ReachInbox as never, DURATION));
