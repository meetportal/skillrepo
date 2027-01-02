import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterGiveAndTake } from ".";
import { film } from "./film";

registerRoot(single("StarterGiveAndTake", StarterGiveAndTake as never, film.frames));
