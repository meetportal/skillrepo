import { registerRoot } from "remotion";
import { single } from "../single";
import { TheVerdict } from ".";
import { DURATION } from "./timing";

registerRoot(single("TheVerdict", TheVerdict as never, DURATION));
