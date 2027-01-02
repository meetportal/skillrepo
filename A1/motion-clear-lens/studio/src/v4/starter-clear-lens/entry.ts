import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterClearLens } from ".";
import { film } from "./film";

registerRoot(single("StarterClearLens", StarterClearLens as never, film.frames));
