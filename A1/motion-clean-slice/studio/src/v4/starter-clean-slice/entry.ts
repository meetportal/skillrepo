import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterCleanSlice } from ".";
import { film } from "./film";

registerRoot(single("StarterCleanSlice", StarterCleanSlice as never, film.frames));
