import { registerRoot } from "remotion";
import { single } from "../single";
import { InboxSolved } from ".";
import { DURATION } from "./timing";

registerRoot(single("InboxSolved", InboxSolved as never, DURATION));
