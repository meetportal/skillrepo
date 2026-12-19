import { registerRoot } from "remotion";
import { single } from "../single";
import { ExplodedView } from ".";
import { DURATION } from "./timing";

registerRoot(single("ExplodedView", ExplodedView as never, DURATION));
