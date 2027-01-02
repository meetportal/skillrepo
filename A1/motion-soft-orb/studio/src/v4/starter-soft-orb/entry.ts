import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterSoftOrb } from ".";
import { film } from "./film";

registerRoot(single("StarterSoftOrb", StarterSoftOrb as never, film.frames));
