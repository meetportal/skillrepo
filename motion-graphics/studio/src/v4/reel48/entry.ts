import { registerRoot } from "remotion";
import { single } from "../single";
import { InstructionManual } from ".";
import { DURATION } from "./timing";

registerRoot(single("InstructionManual", InstructionManual as never, DURATION));
