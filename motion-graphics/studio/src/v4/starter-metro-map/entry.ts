import { registerRoot } from "remotion";
import { single } from "../single";
import { MetroMap } from ".";
import { DURATION } from "./timing";

registerRoot(single("MetroMap", MetroMap as never, DURATION));
