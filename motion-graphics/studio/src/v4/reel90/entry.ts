import { registerRoot } from "remotion";
import { single } from "../single";
import { NowBoarding } from ".";
import { DURATION } from "./timing";

registerRoot(single("NowBoarding", NowBoarding as never, DURATION));
