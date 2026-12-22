import { registerRoot } from "remotion";
import { single } from "../single";
import { SlotMachine } from ".";
import { DURATION } from "./timing";

registerRoot(single("SlotMachine", SlotMachine as never, DURATION));
