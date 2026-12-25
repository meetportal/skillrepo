import { registerRoot } from "remotion";
import { single } from "../single";
import { FrontPageReel } from ".";
import { DURATION } from "./timing";

registerRoot(single("FrontPage", FrontPageReel as never, DURATION));
