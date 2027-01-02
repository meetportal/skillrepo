import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterOneBit } from ".";
import { film } from "./film";

registerRoot(single("StarterOneBit", StarterOneBit as never, film.frames));
