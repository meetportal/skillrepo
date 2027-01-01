import { registerRoot } from "remotion";
import { single } from "../single";
import { LiveFrame303 } from ".";
import { film } from "./film";

registerRoot(single("LiveFrame303", LiveFrame303 as never, film.frames));
