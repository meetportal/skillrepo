import { registerRoot } from "remotion";
import { single } from "../single";
import { MythOrFact } from ".";
import { DURATION } from "./timing";

registerRoot(single("MythOrFact", MythOrFact as never, DURATION));
