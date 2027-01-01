import { registerRoot } from "remotion";
import { single } from "../single";
import { WordWeight278 } from ".";
import { film } from "./film";

registerRoot(single("WordWeight278", WordWeight278 as never, film.frames));
