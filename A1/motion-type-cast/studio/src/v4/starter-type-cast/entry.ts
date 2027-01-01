import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterTypeCast } from ".";
import { film } from "./film";

registerRoot(single("StarterTypeCast", StarterTypeCast as never, film.frames));
