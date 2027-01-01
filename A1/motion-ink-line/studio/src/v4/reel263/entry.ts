import { registerRoot } from "remotion";
import { single } from "../single";
import { InkLine263 } from ".";
import { film } from "./film";

registerRoot(single("InkLine263", InkLine263 as never, film.frames));
