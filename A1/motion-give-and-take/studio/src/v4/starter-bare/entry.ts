import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterBare } from ".";
import { film } from "./film";

registerRoot(single("StarterBare", StarterBare as never, film.frames));
