import { registerRoot } from "remotion";
import { single } from "../single";
import { InkLine262 } from ".";
import { film } from "./film";

registerRoot(single("InkLine262", InkLine262 as never, film.frames));
