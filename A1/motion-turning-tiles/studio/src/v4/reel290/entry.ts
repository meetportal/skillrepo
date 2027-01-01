import { registerRoot } from "remotion";
import { single } from "../single";
import { TurningTiles290 } from ".";
import { film } from "./film";

registerRoot(single("TurningTiles290", TurningTiles290 as never, film.frames));
