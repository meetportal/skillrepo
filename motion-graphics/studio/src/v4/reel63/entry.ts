import { registerRoot } from "remotion";
import { single } from "../single";
import { ExplodedStack } from ".";
import { DURATION } from "./timing";

registerRoot(single("ExplodedStack", ExplodedStack as never, DURATION));
