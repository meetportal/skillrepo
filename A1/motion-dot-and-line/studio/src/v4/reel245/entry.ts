import { registerRoot } from "remotion";
import { single } from "../single";
import { FilterSpeaks } from ".";
import { score } from "./score";

registerRoot(single("DotAndLineFilter", FilterSpeaks as never, score.frames));
