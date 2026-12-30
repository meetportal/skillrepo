import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterDotField } from ".";
import { film } from "./film";

registerRoot(single("StarterDotField", StarterDotField as never, film.frames));
