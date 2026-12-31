import { registerRoot } from "remotion";
import { single } from "../single";
import { LateNight } from ".";
import { film } from "./film";

registerRoot(single("LateNight", LateNight as never, film.frames));
