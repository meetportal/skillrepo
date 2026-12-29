import { registerRoot } from "remotion";
import { single } from "../single";
import { Starter } from ".";
import { score } from "./score";

registerRoot(single("StarterDotAndLine", Starter as never, score.frames));
