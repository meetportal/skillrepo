import { registerRoot } from "remotion";
import { single } from "../single";
import { FiveLetters } from ".";
import { DURATION } from "./timing";

registerRoot(single("FiveLetters", FiveLetters as never, DURATION));
