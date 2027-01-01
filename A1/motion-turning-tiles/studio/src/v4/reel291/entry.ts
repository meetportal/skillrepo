import { registerRoot } from "remotion";
import { single } from "../single";
import { TurningTiles291 } from ".";
import { film } from "./film";

registerRoot(single("TurningTiles291", TurningTiles291 as never, film.frames));
