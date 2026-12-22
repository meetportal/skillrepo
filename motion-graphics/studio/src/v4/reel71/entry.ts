import { registerRoot } from "remotion";
import { single } from "../single";
import { RouteJudge } from ".";
import { DURATION } from "./timing";

registerRoot(single("RouteJudge", RouteJudge as never, DURATION));
