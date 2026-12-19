import { registerRoot } from "remotion";
import { single } from "../single";
import { BurningCollage } from ".";
import { DURATION } from "./timing";

registerRoot(single("BurningCollage", BurningCollage as never, DURATION));
