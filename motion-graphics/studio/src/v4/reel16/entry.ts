import { registerRoot } from "remotion";
import { single } from "../single";
import { RetroCollage } from ".";
import { DURATION } from "./timing";

registerRoot(single("RetroCollage", RetroCollage as never, DURATION));
