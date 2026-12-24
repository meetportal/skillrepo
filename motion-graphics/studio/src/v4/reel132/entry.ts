import { registerRoot } from "remotion";
import { single } from "../single";
import { HeistPlan } from ".";
import { DURATION } from "./timing";

registerRoot(single("HeistPlan", HeistPlan as never, DURATION));
