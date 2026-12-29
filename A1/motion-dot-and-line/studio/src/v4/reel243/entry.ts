import { registerRoot } from "remotion";
import { single } from "../single";
import { Road } from ".";
import { score } from "./score";

registerRoot(single("DotAndLineRoad", Road as never, score.frames));
