import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterLetterTiles } from ".";
import { film } from "./film";

registerRoot(single("StarterLetterTiles", StarterLetterTiles as never, film.frames));
