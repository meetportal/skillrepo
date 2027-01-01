import { registerRoot } from "remotion";
import { single } from "../single";
import { LiveFrame302 } from ".";
import { film } from "./film";

registerRoot(single("LiveFrame302", LiveFrame302 as never, film.frames));
