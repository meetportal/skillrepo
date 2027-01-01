import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterMarkedWord } from ".";
import { film } from "./film";

registerRoot(single("StarterMarkedWord", StarterMarkedWord as never, film.frames));
