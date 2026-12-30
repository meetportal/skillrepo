import { registerRoot } from "remotion";
import { single } from "../single";
import { LiveEdit256 } from ".";
import { film } from "./film";

registerRoot(single("LiveEdit256", LiveEdit256 as never, film.frames));
