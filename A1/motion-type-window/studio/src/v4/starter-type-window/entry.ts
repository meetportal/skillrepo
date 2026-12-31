import { registerRoot } from "remotion";
import { single } from "../single";
import { SeaBath } from ".";
import { film } from "./film";

registerRoot(single("SeaBath", SeaBath as never, film.frames));
