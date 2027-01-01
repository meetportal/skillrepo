import { registerRoot } from "remotion";
import { single } from "../single";
import { RaatKeDoBaje } from ".";
import { film } from "./film";

registerRoot(single("RaatKeDoBaje", RaatKeDoBaje as never, film.frames));
