import { registerRoot } from "remotion";
import { single } from "../single";
import { WordWeight279 } from ".";
import { film } from "./film";

registerRoot(single("WordWeight279", WordWeight279 as never, film.frames));
