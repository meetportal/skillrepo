import { registerRoot } from "remotion";
import { single } from "../single";
import { NoAnswer } from ".";
import { score } from "./score";

registerRoot(single("DotAndLineB", NoAnswer as never, score.frames));
