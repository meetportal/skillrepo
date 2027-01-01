import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterFocusPull } from ".";
import { film } from "./film";

registerRoot(single("StarterFocusPull", StarterFocusPull as never, film.frames));
