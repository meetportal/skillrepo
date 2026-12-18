import { registerRoot } from "remotion";
import { single } from "../single";
import { PixelQuest } from ".";
import { DURATION } from "./timing";

registerRoot(single("PixelQuest", PixelQuest as never, DURATION));
