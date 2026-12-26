import { registerRoot } from "remotion";
import { single } from "../single";
import { TaleOfTheColdEmail } from ".";
import { DURATION } from "./timing";

registerRoot(single("TaleOfTheColdEmail", TaleOfTheColdEmail as never, DURATION));
