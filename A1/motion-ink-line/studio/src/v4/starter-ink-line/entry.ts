import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterInkLine } from ".";
import { film } from "./film";

registerRoot(single("StarterInkLine", StarterInkLine as never, film.frames));
