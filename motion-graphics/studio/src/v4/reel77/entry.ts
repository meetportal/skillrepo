import { registerRoot } from "remotion";
import { single } from "../single";
import { SameWords } from ".";
import { DURATION } from "./timing";

registerRoot(single("SameWords", SameWords as never, DURATION));
