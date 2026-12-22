import { registerRoot } from "remotion";
import { single } from "../single";
import { SameEmail } from ".";
import { DURATION } from "./timing";

registerRoot(single("SameEmail", SameEmail as never, DURATION));
