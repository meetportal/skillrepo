import { registerRoot } from "remotion";
import { single } from "../single";
import { CleanSlice284 } from ".";
import { film } from "./film";

registerRoot(single("CleanSlice284", CleanSlice284 as never, film.frames));
