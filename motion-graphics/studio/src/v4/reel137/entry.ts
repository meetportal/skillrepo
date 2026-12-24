import { registerRoot } from "remotion";
import { single } from "../single";
import { TwoEndings } from ".";
import { DURATION } from "./timing";

registerRoot(single("TwoEndings", TwoEndings as never, DURATION));
