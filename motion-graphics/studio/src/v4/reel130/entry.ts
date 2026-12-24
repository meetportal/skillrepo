import { registerRoot } from "remotion";
import { single } from "../single";
import { SwipeRight } from ".";
import { DURATION } from "./timing";

registerRoot(single("SwipeRight", SwipeRight as never, DURATION));
