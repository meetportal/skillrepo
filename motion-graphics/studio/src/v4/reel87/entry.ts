import { registerRoot } from "remotion";
import { single } from "../single";
import { ReturnThat } from ".";
import { DURATION } from "./timing";

registerRoot(single("ReturnThat", ReturnThat as never, DURATION));
