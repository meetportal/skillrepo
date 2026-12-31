import { registerRoot } from "remotion";
import { single } from "../single";
import { TwoInksB } from ".";
import { film } from "./film";

registerRoot(single("TwoInksB", TwoInksB as never, film.frames));
