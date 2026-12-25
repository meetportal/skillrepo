import { registerRoot } from "remotion";
import { single } from "../single";
import { ComingSoon } from ".";
import { DURATION } from "./timing";

registerRoot(single("ComingSoon", ComingSoon as never, DURATION));
