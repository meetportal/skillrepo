import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterLitEdge } from ".";
import { film } from "./film";

registerRoot(single("StarterLitEdge", StarterLitEdge as never, film.frames));
