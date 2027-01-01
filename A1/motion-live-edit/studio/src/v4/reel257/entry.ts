import { registerRoot } from "remotion";
import { single } from "../single";
import { LiveEdit257 } from ".";
import { film } from "./film";

registerRoot(single("LiveEdit257", LiveEdit257 as never, film.frames));
