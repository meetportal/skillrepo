import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterTwoHalves } from ".";
import { film } from "./film";

registerRoot(single("StarterTwoHalves", StarterTwoHalves as never, film.frames));
