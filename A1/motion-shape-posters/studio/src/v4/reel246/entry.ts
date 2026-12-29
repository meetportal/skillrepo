import { registerRoot } from "remotion";
import { single } from "../single";
import { Reel } from ".";
import { film } from "./film";

registerRoot(single("ShapePosters", Reel as never, film.frames));
