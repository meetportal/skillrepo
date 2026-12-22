import { registerRoot } from "remotion";
import { single } from "../single";
import { ShadowPuppets } from ".";
import { DURATION } from "./timing";

registerRoot(single("ShadowPuppets", ShadowPuppets as never, DURATION));
