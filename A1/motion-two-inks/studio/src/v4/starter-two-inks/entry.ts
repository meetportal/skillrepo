import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterTwoInks } from ".";
import { film } from "./film";

registerRoot(single("StarterTwoInks", StarterTwoInks as never, film.frames));
