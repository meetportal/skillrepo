import { registerRoot } from "remotion";
import { single } from "../single";
import { TwoJars } from ".";
import { DURATION } from "./timing";

registerRoot(single("TwoJars", TwoJars as never, DURATION));
