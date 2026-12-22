import { registerRoot } from "remotion";
import { single } from "../single";
import { TowerStack } from ".";
import { DURATION } from "./timing";

registerRoot(single("TowerStack", TowerStack as never, DURATION));
