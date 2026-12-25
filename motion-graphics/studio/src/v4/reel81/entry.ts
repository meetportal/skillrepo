import { registerRoot } from "remotion";
import { single } from "../single";
import { NobodyReplying } from ".";
import { DURATION } from "./timing";

registerRoot(single("NobodyReplying", NobodyReplying as never, DURATION));
