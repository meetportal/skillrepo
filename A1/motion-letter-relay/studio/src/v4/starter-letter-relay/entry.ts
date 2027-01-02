import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterLetterRelay } from ".";
import { film } from "./film";

registerRoot(single("StarterLetterRelay", StarterLetterRelay as never, film.frames));
