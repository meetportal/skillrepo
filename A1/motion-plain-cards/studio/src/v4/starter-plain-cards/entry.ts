import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterPlainCards } from ".";
import { film } from "./film";

registerRoot(single("StarterPlainCards", StarterPlainCards as never, film.frames));
