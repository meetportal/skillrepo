import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterTurningTiles } from ".";
import { film } from "./film";

registerRoot(single("StarterTurningTiles", StarterTurningTiles as never, film.frames));
