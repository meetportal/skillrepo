import { registerRoot } from "remotion";
import { single } from "../single";
import { Closer } from ".";
import { film } from "./film";

registerRoot(single("OneControl249", Closer as never, film.frames));
