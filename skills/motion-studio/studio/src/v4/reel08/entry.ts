import { registerRoot } from "remotion";
import { single } from "../single";
import { GlobeArcs } from "./index";
import { DURATION } from "./timing";

registerRoot(single("GlobeArcs", GlobeArcs as never, DURATION));
