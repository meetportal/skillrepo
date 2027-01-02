import { registerRoot } from "remotion";
import { single } from "../single";
import { HiddenEdge316 } from ".";
import { film } from "./film";

registerRoot(single("HiddenEdge316", HiddenEdge316 as never, film.frames));
