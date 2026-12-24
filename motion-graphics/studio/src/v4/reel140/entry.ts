import { registerRoot } from "remotion";
import { single } from "../single";
import { InCaseOfSpam } from ".";
import { DURATION } from "./timing";

registerRoot(single("InCaseOfSpam", InCaseOfSpam as never, DURATION));
