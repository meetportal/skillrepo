import { registerRoot } from "remotion";
import { single } from "../single";
import { LaidOutMuseum } from ".";
import { film } from "./film";

registerRoot(single("LaidOutMuseum", LaidOutMuseum as never, film.frames));
