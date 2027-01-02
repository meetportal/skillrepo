import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterHiddenEdge } from ".";
import { film } from "./film";

registerRoot(single("StarterHiddenEdge", StarterHiddenEdge as never, film.frames));
