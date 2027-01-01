import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterRibbedGlass } from ".";
import { film } from "./film";

registerRoot(single("StarterRibbedGlass", StarterRibbedGlass as never, film.frames));
