import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterTypeRings } from ".";
import { film } from "./film";

registerRoot(single("StarterTypeRings", StarterTypeRings as never, film.frames));
