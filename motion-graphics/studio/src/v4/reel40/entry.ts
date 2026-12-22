import { registerRoot } from "remotion";
import { single } from "../single";
import { TierList } from ".";
import { DURATION } from "./timing";

registerRoot(single("TierList", TierList as never, DURATION));
