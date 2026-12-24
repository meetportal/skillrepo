import { registerRoot } from "remotion";
import { single } from "../single";
import { ReadTheLabel } from ".";
import { DURATION } from "./timing";

registerRoot(single("ReadTheLabel", ReadTheLabel as never, DURATION));
