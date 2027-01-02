import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterPeelOff } from ".";
import { film } from "./film";

registerRoot(single("StarterPeelOff", StarterPeelOff as never, film.frames));
