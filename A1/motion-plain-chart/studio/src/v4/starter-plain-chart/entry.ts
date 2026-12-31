import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterPlainChart } from ".";
import { film } from "./film";

registerRoot(single("StarterPlainChart", StarterPlainChart as never, film.frames));
