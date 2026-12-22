import { registerRoot } from "remotion";
import { single } from "../single";
import { OneShape } from ".";
import { DURATION } from "./timing";

registerRoot(single("OneShape", OneShape as never, DURATION));
