import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterWordWeight } from ".";
import { film } from "./film";

registerRoot(single("StarterWordWeight", StarterWordWeight as never, film.frames));
