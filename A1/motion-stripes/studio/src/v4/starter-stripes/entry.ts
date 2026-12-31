import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterStripes } from ".";
import { film } from "./film";

registerRoot(single("StarterStripes", StarterStripes as never, film.frames));
