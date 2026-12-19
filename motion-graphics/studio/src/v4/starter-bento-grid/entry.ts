import { registerRoot } from "remotion";
import { single } from "../single";
import { BentoGrid } from ".";
import { DURATION } from "./timing";

registerRoot(single("BentoGrid", BentoGrid as never, DURATION));
