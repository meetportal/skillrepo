import { registerRoot } from "remotion";
import { single } from "../single";
import { ShapePostersB } from ".";
import { film } from "./film";

registerRoot(single("ShapePostersB", ShapePostersB as never, film.frames));
